from __future__ import annotations

import sqlite3
from dataclasses import dataclass, field
from typing import Protocol
from uuid import uuid4


class DeliveryGateway(Protocol):
    def find(self, key: str) -> str | None: ...
    def send(self, key: str, to: str, subject: str, body: str) -> str: ...


class TransientError(Exception):
    """The gateway failed before delivering."""


class TimeoutAfterDeliver(TransientError):
    """The message was delivered but the caller never saw the answer: the classic duplicate-send trap."""


@dataclass
class MailGateway:
    """In-memory stand-in for a transactional mail API. `dedupe` mimics providers that honour an
    idempotency key; with dedupe=False only sequential retries are protected by a prior lookup."""

    dedupe: bool = True
    faults: list[str] = field(default_factory=list)  # consumed one per send call: 'transient' | 'timeout_after_deliver'
    deliveries: list[dict] = field(default_factory=list)  # every real delivery, for counting duplicates
    _by_key: dict[str, dict] = field(default_factory=dict)

    def find(self, key: str) -> str | None:
        r = self._by_key.get(key)
        return r["id"] if r else None

    def send(self, key: str, to: str, subject: str, body: str) -> str:
        fault = self.faults.pop(0) if self.faults else None
        if fault == "transient":
            raise TransientError("gateway 503")
        if self.dedupe and key in self._by_key:
            rec = self._by_key[key]
        else:
            rec = {"id": f"msg-{len(self.deliveries) + 1:04d}", "key": key, "to": to, "subject": subject, "body": body}
            self.deliveries.append(rec)
            self._by_key.setdefault(key, rec)
        if fault == "timeout_after_deliver":
            raise TimeoutAfterDeliver("read timeout after delivery")
        return rec["id"]


class ReceiptGateway:
    """Local simulator. A separate SQLite file stands in for a provider's durable receipts.

    No network calls or message content. A unique key makes concurrent retries
    resolve to the same receipt, independent of the worker's transaction.
    """

    def __init__(self, path: str):
        self.db = sqlite3.connect(path)
        self.db.execute("CREATE TABLE IF NOT EXISTS receipts (key TEXT PRIMARY KEY, id TEXT UNIQUE NOT NULL)")

    def close(self) -> None:
        self.db.close()

    def find(self, key: str) -> str | None:
        row = self.db.execute("SELECT id FROM receipts WHERE key=?", (key,)).fetchone()
        return row[0] if row else None

    def send(self, key: str, to: str, subject: str, body: str) -> str:
        with self.db:
            self.db.execute("INSERT INTO receipts(key,id) VALUES(?,?) ON CONFLICT(key) DO NOTHING", (key, f"sim-{uuid4().hex}"))
            return self.db.execute("SELECT id FROM receipts WHERE key=?", (key,)).fetchone()[0]
