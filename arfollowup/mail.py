"""Delivery gateways. The engine talks to a provider through three calls: `send(key, ...)`, `find(key)` and `receipt(key)`.
Everything here is a local simulator. A real provider would need its own contract test before use."""
from __future__ import annotations

import sqlite3
import time
from dataclasses import dataclass, field
from typing import Protocol
from uuid import uuid4

from .util import FIXTURE_NOON, Clock, sha


class DeliveryGateway(Protocol):
    idempotent: bool  # True only when the provider guarantees one message per key, even for concurrent retries

    def find(self, key: str) -> str | None: ...
    def receipt(self, key: str) -> dict | None: ...
    def send(self, key: str, to: str, subject: str, body: str) -> str: ...


class TransientError(Exception):
    """The gateway failed and the message was not accepted. Safe to retry."""


class AmbiguousOutcome(TransientError):
    """The caller cannot tell whether the provider accepted the message (for example a read timeout)."""


class TimeoutAfterDeliver(AmbiguousOutcome):
    """The simulator's version of the classic duplicate-send trap: accepted, but the caller never saw the answer."""


def payload_hash(to: str, subject: str, body: str) -> str:
    return sha(to, subject, body)


@dataclass
class MailGateway:
    """In-memory stand-in for a transactional mail API. `dedupe` says whether the provider honours an idempotency key.
    `clock` stamps provider acceptance; without one the engine stamps the time it first saw the receipt."""

    dedupe: bool = True
    faults: list[str] = field(default_factory=list)  # consumed one per send call: 'transient' | 'timeout_after_deliver'
    deliveries: list[dict] = field(default_factory=list)  # every real acceptance, for counting duplicates
    clock: Clock | None = None
    _by_key: dict[str, dict] = field(default_factory=dict)

    @property
    def idempotent(self) -> bool:
        return self.dedupe

    def find(self, key: str) -> str | None:
        r = self._by_key.get(key)
        return r["id"] if r else None

    def receipt(self, key: str) -> dict | None:
        return self._by_key.get(key)

    def send(self, key: str, to: str, subject: str, body: str) -> str:
        fault = self.faults.pop(0) if self.faults else None
        if fault == "transient":
            raise TransientError("gateway 503")
        if self.dedupe and key in self._by_key:
            rec = self._by_key[key]
        else:
            rec = {"id": f"msg-{len(self.deliveries) + 1:04d}", "key": key, "to": to, "subject": subject, "body": body,
                   "payload_hash": payload_hash(to, subject, body), "accepted_at": self.clock.now() if self.clock else None}
            self.deliveries.append(rec)
            self._by_key.setdefault(key, rec)
        if fault == "timeout_after_deliver":
            raise TimeoutAfterDeliver("read timeout after delivery")
        return rec["id"]


class ReceiptGateway:
    """Local simulator. A separate SQLite file stands in for a provider's durable receipts.

    No network calls. A unique key makes concurrent retries resolve to the same receipt, independent of the worker's
    transaction. It is the only gateway here with a verified idempotency contract, and only as a simulator."""

    idempotent = True

    def __init__(self, path: str, clock: Clock | None = None):
        self.db = sqlite3.connect(path)
        self.db.execute("CREATE TABLE IF NOT EXISTS receipts (key TEXT PRIMARY KEY, id TEXT UNIQUE NOT NULL, accepted_at REAL, payload_hash TEXT)")
        # All processes sharing this simulator use the same business epoch, including after a restart.
        if clock is None:
            with self.db:
                self.db.execute("CREATE TABLE IF NOT EXISTS demo_clock (id INTEGER PRIMARY KEY, started REAL NOT NULL)")
                self.db.execute("INSERT OR IGNORE INTO demo_clock VALUES(1,?)", (time.time(),))
                started = self.db.execute("SELECT started FROM demo_clock WHERE id=1").fetchone()[0]
            clock = Clock(source=lambda: FIXTURE_NOON + (time.time() - started))
        self.clock = clock

    def close(self) -> None:
        self.db.close()

    def find(self, key: str) -> str | None:
        row = self.db.execute("SELECT id FROM receipts WHERE key=?", (key,)).fetchone()
        return row[0] if row else None

    def receipt(self, key: str) -> dict | None:
        row = self.db.execute("SELECT id, accepted_at, payload_hash FROM receipts WHERE key=?", (key,)).fetchone()
        return {"id": row[0], "key": key, "accepted_at": row[1], "payload_hash": row[2]} if row else None

    def send(self, key: str, to: str, subject: str, body: str) -> str:
        now = self.clock.now()
        with self.db:
            self.db.execute("INSERT INTO receipts(key,id,accepted_at,payload_hash) VALUES(?,?,?,?) ON CONFLICT(key) DO NOTHING",
                            (key, f"sim-{uuid4().hex}", now, payload_hash(to, subject, body)))
            return self.db.execute("SELECT id FROM receipts WHERE key=?", (key,)).fetchone()[0]
