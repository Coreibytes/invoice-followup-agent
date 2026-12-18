from __future__ import annotations

import json
import sqlite3
import threading
from contextlib import contextmanager

from .policy import CUSTOMER_HOLD_INTENTS
from .util import sha

SCHEMA = """
CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY, as_of TEXT, status TEXT, created REAL, meta TEXT);
CREATE TABLE IF NOT EXISTS items(id TEXT PRIMARY KEY, run_id TEXT, invoice_id TEXT, customer_id TEXT, state TEXT, version INTEGER DEFAULT 1,
  data TEXT, lease_owner TEXT, lease_until REAL DEFAULT 0, attempts INTEGER DEFAULT 0, next_at REAL DEFAULT 0, updated REAL);
CREATE TABLE IF NOT EXISTS drafts(item_id TEXT, version INTEGER, subject TEXT, body TEXT, kind TEXT, stage INTEGER, role TEXT, reviewer TEXT, created REAL,
  PRIMARY KEY(item_id, version));
CREATE TABLE IF NOT EXISTS approvals(id INTEGER PRIMARY KEY AUTOINCREMENT, item_id TEXT, draft_version INTEGER, approver TEXT, role TEXT,
  decision TEXT, note TEXT, ts REAL);
CREATE TABLE IF NOT EXISTS outbox(key TEXT PRIMARY KEY, item_id TEXT, run_id TEXT, customer_id TEXT, invoice_id TEXT, to_addr TEXT, subject TEXT, body TEXT,
  payload_hash TEXT, status TEXT, gateway_id TEXT, attempts INTEGER DEFAULT 0, created REAL, sent_at REAL, draft_version INTEGER, sent_day TEXT, facts TEXT);
CREATE UNIQUE INDEX IF NOT EXISTS one_open_attempt_per_customer ON outbox(customer_id) WHERE status IN ('pending','unknown');
CREATE TABLE IF NOT EXISTS resolutions(id INTEGER PRIMARY KEY AUTOINCREMENT, customer_id TEXT, message_id TEXT, body_hash TEXT, resolver TEXT, role TEXT, note TEXT, ts REAL,
  UNIQUE(customer_id, message_id));
CREATE TABLE IF NOT EXISTS resolution_reviews(customer_id TEXT, message_id TEXT, body_hash TEXT, reviewed TEXT, resolver TEXT, ts REAL);
CREATE INDEX IF NOT EXISTS ix_reviewed_revision ON resolution_reviews(customer_id, message_id, reviewed);
CREATE TABLE IF NOT EXISTS unresolved_contacts(customer_id TEXT, message_id TEXT, signal TEXT,
  PRIMARY KEY(customer_id, message_id));
CREATE TABLE IF NOT EXISTS spans(id INTEGER PRIMARY KEY AUTOINCREMENT, trace_id TEXT, parent INTEGER, name TEXT, kind TEXT, start REAL, end REAL,
  status TEXT, attrs TEXT);
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT, run_id TEXT, item_id TEXT, ts REAL, kind TEXT, payload TEXT, prev TEXT, hash TEXT);
CREATE INDEX IF NOT EXISTS ix_items_run ON items(run_id);
CREATE INDEX IF NOT EXISTS ix_spans_trace ON spans(trace_id);
"""


class LeaseLost(Exception):
    """A worker tried to write an item whose lease had expired and been taken by another worker."""


class Store:
    def __init__(self, path: str = ":memory:"):
        self.db = sqlite3.connect(path, check_same_thread=False, isolation_level=None)
        self.db.row_factory = sqlite3.Row
        self.lock = threading.RLock()
        if path != ":memory:":
            self.db.execute("PRAGMA journal_mode=WAL")
        self.db.execute("PRAGMA foreign_keys=ON")
        self.db.executescript(SCHEMA)
        self._depth = 0

    @contextmanager
    def tx(self):
        """Atomic block. Nested use joins the outer transaction."""
        with self.lock:
            if self._depth:
                self._depth += 1
                try:
                    yield
                finally:
                    self._depth -= 1
                return
            self.db.execute("BEGIN IMMEDIATE")
            self._depth = 1
            try:
                yield
                self.db.execute("COMMIT")
            except BaseException:
                self.db.execute("ROLLBACK")
                raise
            finally:
                self._depth = 0

    def q(self, sql: str, *a) -> list[sqlite3.Row]:
        with self.lock:
            return self.db.execute(sql, a).fetchall()

    def x(self, sql: str, *a) -> sqlite3.Cursor:
        with self.lock:
            return self.db.execute(sql, a)

    # ---- items
    def item(self, item_id: str) -> dict:
        r = self.q("SELECT * FROM items WHERE id=?", item_id)
        if not r:
            raise KeyError(item_id)
        d = dict(r[0])
        d["data"] = json.loads(d["data"] or "{}")
        return d

    def items(self, run_id: str) -> list[dict]:
        out = []
        for r in self.q("SELECT * FROM items WHERE run_id=? ORDER BY invoice_id", run_id):
            d = dict(r)
            d["data"] = json.loads(d["data"] or "{}")
            out.append(d)
        return out

    def save_item(self, item: dict, now: float, owner: str | None = None) -> None:
        """With an owner the write is fenced: it fails if that worker no longer holds the item's lease."""
        c = self.x("UPDATE items SET state=?, version=?, data=?, attempts=?, next_at=?, updated=? WHERE id=? AND (? IS NULL OR lease_owner=?)",
                   item["state"], item["version"], json.dumps(item["data"], sort_keys=True, default=str), item["attempts"], item["next_at"], now,
                   item["id"], owner, owner)
        if c.rowcount != 1:
            raise LeaseLost(item["id"])
        # Persist contact blocks alongside the decision that established them.
        # A later mailbox snapshot may omit or reclassify the original message.
        if item["state"] in ("HELD", "ESCALATED"):
            extra = item["data"].get("decision", {}).get("extra", {})
            if extra.get("signal") in CUSTOMER_HOLD_INTENTS and extra.get("source"):
                self.x("INSERT OR IGNORE INTO unresolved_contacts VALUES(?,?,?)",
                       item["customer_id"], extra["source"], extra["signal"])

    def claim(self, item_id: str, owner: str, now: float, secs: float) -> bool:
        with self.tx():
            c = self.x("UPDATE items SET lease_owner=?, lease_until=? WHERE id=? AND (lease_owner IS NULL OR lease_until<? OR lease_owner=?)",
                       owner, now + secs, item_id, now, owner)
            return c.rowcount == 1

    def release(self, item_id: str, owner: str) -> None:
        self.x("UPDATE items SET lease_owner=NULL, lease_until=0 WHERE id=? AND lease_owner=?", item_id, owner)

    # ---- spans
    def span_open(self, trace_id: str, parent: int | None, name: str, kind: str, start: float) -> int:
        return self.x("INSERT INTO spans(trace_id,parent,name,kind,start,status,attrs) VALUES(?,?,?,?,?,'open','{}')", trace_id, parent, name, kind, start).lastrowid

    def span_close(self, sid: int, end: float, status: str, attrs: str) -> None:
        self.x("UPDATE spans SET end=?, status=?, attrs=? WHERE id=?", end, status, attrs, sid)

    def spans(self, trace_id: str) -> list[dict]:
        return [{**dict(r), "attrs": json.loads(r["attrs"] or "{}")} for r in self.q("SELECT * FROM spans WHERE trace_id=? ORDER BY id", trace_id)]

    # ---- audit (hash chained)
    def event(self, run_id: str, item_id: str | None, ts: float, kind: str, payload: dict) -> None:
        with self.tx():
            prev = self.q("SELECT hash FROM events ORDER BY id DESC LIMIT 1")
            prev_h = prev[0]["hash"] if prev else "genesis"
            body = json.dumps(payload, sort_keys=True, default=str)
            self.x("INSERT INTO events(run_id,item_id,ts,kind,payload,prev,hash) VALUES(?,?,?,?,?,?,?)",
                   run_id, item_id, ts, kind, body, prev_h, sha(prev_h, run_id, item_id, ts, kind, body))

    def verify_chain(self) -> bool:
        prev_h = "genesis"
        for r in self.q("SELECT * FROM events ORDER BY id"):
            if r["prev"] != prev_h or r["hash"] != sha(prev_h, r["run_id"], r["item_id"], r["ts"], r["kind"], r["payload"]):
                return False
            prev_h = r["hash"]
        return True

    def events(self, run_id: str, item_id: str | None = None) -> list[dict]:
        sql, a = "SELECT * FROM events WHERE run_id=?", [run_id]
        if item_id:
            sql, a = sql + " AND item_id=?", a + [item_id]
        return [{**dict(r), "payload": json.loads(r["payload"])} for r in self.q(sql + " ORDER BY id", *a)]
