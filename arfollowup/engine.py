"""The durable run engine. A run is a set of items (one per invoice); each item is a state machine whose every
transition is committed before the next step. Kill the process anywhere and a new worker picks up where it stopped,
without losing work and without sending the same email twice.

Three ideas carry the safety:
  * An ATTEMPT is one exact message (invoice, stage, kind, recipient, subject, body). Its id is the provider idempotency key.
  * An ACCOUNT RESERVATION is a row in the outbox with status pending or unknown. The database allows one per customer, so
    no other invoice, stage, run or worker can contact that customer until the outcome is known.
  * The cooldown is measured from the provider's own acceptance time, not from the run date or the approval date."""
from __future__ import annotations

import json
import sqlite3
from collections.abc import Callable
from datetime import UTC, datetime

from . import AS_OF
from .agents import ClassifierAgent, DrafterAgent, ReviewerAgent
from .data import Ledger
from .mail import AmbiguousOutcome, DeliveryGateway, TransientError, payload_hash
from .models import Model
from .policy import decide, required_role
from .schema import ROLE_PERMS, Classification, Decision, can_approve
from .store import Store
from .trace import Tracer
from .util import Clock, Masker, add_days, sha

TERMINAL = {"SKIPPED", "HELD", "ESCALATED", "REJECTED", "SENT", "FAILED"}
LEASE_SECS = 300


def attempt_key(invoice_id: str, stage: int, kind: str | None, to: str, subject: str, body: str) -> str:
    """One logical attempt = one invoice, stage, kind and exact message. A different text is a different attempt;
    the same text in a later run is the same attempt, so it cannot be delivered twice."""
    return sha(invoice_id, stage, kind, payload_hash(to, subject, body))[:32]


class SimulatedCrash(BaseException):
    """Raised by fault injection to model a killed process. BaseException so no handler swallows it."""


class PermissionDenied(Exception):
    pass


class StaleApproval(Exception):
    pass


class ReviewFailed(Exception):
    def __init__(self, problems: list[str]):
        super().__init__("; ".join(problems))
        self.problems = problems


class Engine:
    def __init__(self, store: Store, ledger: Ledger, model: Model, gateway: DeliveryGateway, clock: Clock | None = None, worker: str = "worker-1",
                 prompt: str = "v2", faults: dict | None = None, sleep: Callable[[float], None] | None = None, max_send_attempts: int = 3, cooldown_days: int = 3,
                 business: Clock | None = None):
        self.store, self.ledger, self.model, self.gateway = store, ledger, model, gateway
        self.clock, self.worker, self.prompt = clock or Clock(), worker, prompt
        self.business = business or getattr(gateway, "clock", None) or self.clock
        self.faults, self.sleep, self.max_send_attempts = dict(faults or {}), sleep or (lambda s: None), max_send_attempts
        self.cooldown_days = cooldown_days
        self.classifier, self.drafter = ClassifierAgent(model, prompt), DrafterAgent(model)
        self.reviewer = ReviewerAgent([c.name for c in ledger.customers.values()])
        self.steps = 0
        self._fence: str | None = None

    @property
    def masker(self) -> Masker:
        return Masker(self.ledger.contact_names())  # rebuilt each time so contacts added later are covered

    # ---------------------------------------------------------------- dates and account state
    def today(self) -> str:
        return self.business.day()

    def _run_asof(self, it: dict) -> str:
        return self.store.q("SELECT as_of FROM runs WHERE id=?", it["run_id"])[0]["as_of"]

    def _eff(self, it: dict) -> str:
        """The date decisions use: the run's date, or the business date if that is later (an approval can wait for days)."""
        return max(self._run_asof(it), self.today())

    def _recent(self) -> list[tuple[str, str]]:
        """Who was contacted and when: the day the provider ACCEPTED each message. Read from the outbox, so it survives a restart."""
        rows = self.store.q("SELECT customer_id c, sent_day d FROM outbox WHERE status='sent' AND sent_day IS NOT NULL")
        return list(self.ledger.recent_outbound) + [(r["c"], r["d"]) for r in rows]

    def _in_flight(self, customer_id: str, exclude: str | None = None) -> list[dict]:
        rows = self.store.q("SELECT * FROM outbox WHERE customer_id=? AND status IN ('pending','unknown') AND key IS NOT ?", customer_id, exclude)
        return [dict(r) for r in rows]

    def _resolved(self, customer_id: str) -> frozenset[str]:
        """A correction, reassignment or redating requires fresh review."""
        now = {m.id: sha(m.invoice_id, m.received, m.body) for m in self.ledger.messages if m.customer_id == customer_id}
        return frozenset(r["message_id"] for r in self.store.q("SELECT message_id, body_hash FROM resolutions WHERE customer_id=?", customer_id)
                         if now.get(r["message_id"]) == r["body_hash"])

    # ---------------------------------------------------------------- runs
    def start_run(self, run_id: str | None = None, as_of: str = AS_OF) -> str:
        run_id = run_id or f"run-{as_of}"
        with self.store.tx():
            self.store.x("INSERT OR IGNORE INTO runs(id,as_of,status,created,meta) VALUES(?,?,?,?,?)", run_id, as_of, "RUNNING", self.clock.now(), "{}")
            for inv in self.ledger.invoices.values():
                self.store.x("INSERT OR IGNORE INTO items(id,run_id,invoice_id,customer_id,state,version,data,updated) VALUES(?,?,?,?,?,?,?,?)",
                             f"{run_id}:{inv.id}", run_id, inv.id, inv.customer_id, "NEW", 1, "{}", self.clock.now())
            self.store.event(run_id, None, self.clock.now(), "run_started", {"as_of": as_of})
        return run_id

    def run(self, run_id: str) -> dict:
        """Process every item as far as it can go. Safe to call again after a crash, a pause or an approval."""
        ids = [i["id"] for i in self.store.items(run_id)]
        self._sweep()
        for iid in ids:  # phase 0: anything waiting for a person is re-checked against today's facts, related invoices included
            self._refresh(iid)
        for iid in ids:  # phase A: read every reply first, because one customer's dispute holds its other invoices
            self._advance(iid, stop_at="CLASSIFIED")
        for iid in ids:
            self._advance(iid)
        return self.status(run_id)

    def _sweep(self) -> None:
        """Only pre-dispatch reservations may be released without checking the provider."""
        with self.store.tx():
            for r in self.store.q("SELECT o.key FROM outbox o JOIN items i ON i.id=o.item_id WHERE o.status='pending' AND o.attempts=0 AND i.state NOT IN ('SENDING','RECONCILING')"):
                self._abandon(r["key"], "item is no longer sending; reservation released")

    def status(self, run_id: str) -> dict:
        items = self.store.items(run_id)
        counts: dict[str, int] = {}
        for i in items:
            counts[i["state"]] = counts.get(i["state"], 0) + 1
        waiting = [i["id"] for i in items if i["state"] == "AWAITING_APPROVAL"]
        reconciling = [i["id"] for i in items if i["state"] == "RECONCILING"]
        open_ = [i for i in items if i["state"] not in TERMINAL and i["state"] not in ("AWAITING_APPROVAL", "RECONCILING")]
        status = "DONE" if not waiting and not open_ and not reconciling else "PAUSED" if (waiting or reconciling) and not open_ else "RUNNING"
        self.store.x("UPDATE runs SET status=? WHERE id=?", status, run_id)
        return {"run_id": run_id, "status": status, "counts": counts, "awaiting_approval": waiting, "reconciling": reconciling}

    # ---------------------------------------------------------------- stepping
    def _tr(self, item_id: str) -> Tracer:
        return Tracer(self.store, item_id, self.masker, self.clock)

    def _fault(self, name: str) -> None:
        if self.faults.get(name):
            self.faults[name] = 0
            raise SimulatedCrash(name)

    def _tick(self) -> None:
        self.steps += 1
        n = self.faults.get("after_steps")
        if n and self.steps >= n:
            self.faults["after_steps"] = 0
            raise SimulatedCrash(f"after_steps:{n}")

    def _advance(self, item_id: str, stop_at: str | None = None) -> str:
        if not self.store.claim(item_id, self.worker, self.clock.now(), LEASE_SECS):
            return "LOCKED"
        crashed = False
        self._fence = self.worker
        try:
            while True:
                it = self.store.item(item_id)
                if it["state"] in TERMINAL or it["state"] == "AWAITING_APPROVAL" or (stop_at and it["state"] == stop_at):
                    return it["state"]
                if it["state"] in ("SENDING", "APPROVED") and it["next_at"] > self.clock.now():
                    return it["state"]
                before = it["state"]
                getattr(self, f"_h_{before}")(it)
                self._tick()
                self.store.x("UPDATE items SET lease_until=? WHERE id=? AND lease_owner=?", self.clock.now() + LEASE_SECS, item_id, self.worker)
                if self.store.item(item_id)["state"] == before:
                    return before  # handler made no progress (blocked)
        except SimulatedCrash:
            crashed = True  # a killed process does not release its lease; it has to expire
            raise
        finally:
            self._fence = None
            if not crashed:
                self.store.release(item_id, self.worker)

    def _set(self, it: dict, state: str, **data) -> None:
        with self.store.tx():
            it["state"] = state
            it["data"].update(data)
            self.store.save_item(it, self.clock.now(), self._fence)
            self.store.event(it["run_id"], it["id"], self.clock.now(), "state", {"state": state})

    def _task(self, it: dict, owner: str | None, reason: str) -> None:
        self.store.event(it["run_id"], it["id"], self.clock.now(), "human_task", {"owner": owner, "reason": reason})

    # ---------------------------------------------------------------- reading
    def _watermark(self, customer_id: str, invoice_id: str) -> str:
        """Include edits, late arrivals, same-day messages and recorded resolutions, without storing raw text in a trace."""
        return sha([(m.id, m.received, m.invoice_id, m.body) for m in self.ledger.messages_for(customer_id, invoice_id)], sorted(self._resolved(customer_id)))

    def _h_NEW(self, it: dict) -> None:
        inv = self.ledger.invoices[it["invoice_id"]]
        tr = self._tr(it["id"])
        # Snapshot before calling the model. A reply arriving during inference must invalidate this read.
        watermark = self._watermark(inv.customer_id, inv.id)
        msg = self.ledger.latest_message(inv.customer_id, inv.id)
        if msg is None:
            tr.event("no_reply_on_file", "step")
            cls = Classification("none", 1.0, None, "no reply")
        else:
            with tr.span("read_reply", "tool", message=msg.id, received=msg.received):
                pass
            cls = self.classifier.run(msg.body, tr, received=msg.received, message=msg.id)
        history = []
        for old in self.ledger.messages_for(inv.customer_id, inv.id)[:-1]:  # an older threat is not erased by a newer "thanks"
            hc = self.classifier.run(old.body, tr, received=old.received, message=old.id, span="classify_earlier_reply")
            history.append(hc.to_dict())
        self._set(it, "CLASSIFIED", cls=cls.to_dict(), history=history, watermark=watermark, reply=msg.body if msg else None)

    def _unread_sibling(self, it: dict) -> str | None:
        """A decision cached on a sibling is usable only for the mailbox snapshot it actually read."""
        customer = it["customer_id"]
        seen = {o["invoice_id"]: o["data"].get("watermark") for o in self.store.items(it["run_id"]) if o["customer_id"] == customer}
        siblings = {m.invoice_id for m in self.ledger.messages_for(customer) if m.invoice_id and m.invoice_id != it["invoice_id"]}
        for invoice in sorted(siblings):
            if seen.get(invoice) != self._watermark(customer, invoice):
                return invoice
        return None

    def _siblings(self, it: dict) -> dict[str, Classification]:
        out = {}
        for o in self.store.items(it["run_id"]):
            if o["customer_id"] == it["customer_id"] and o["id"] != it["id"] and o["data"].get("cls"):
                out[o["invoice_id"]] = Classification(**o["data"]["cls"])
                for n, h in enumerate(o["data"].get("history", [])):  # an older dispute on a sibling still counts
                    out[f"{o['invoice_id']}#h{n}"] = Classification(**h)
        return out

    def _decide(self, it: dict, in_flight: bool | None = None) -> Decision:
        inv, cust = self.ledger.invoices[it["invoice_id"]], self.ledger.customers[it["customer_id"]]
        hist = [Classification(**h) for h in it["data"].get("history", [])]
        if in_flight is None:
            in_flight = bool(self._in_flight(cust.id))
        resolved = self._resolved(cust.id)
        dec = decide(inv, cust, Classification(**it["data"]["cls"]), self._siblings(it), self._recent(), self._eff(it), hist, self.cooldown_days,
                     in_flight=in_flight, resolved=resolved)
        if dec.action != "draft":
            return dec
        blocks = self.store.q("SELECT message_id, signal FROM unresolved_contacts WHERE customer_id=? ORDER BY message_id", cust.id)
        for block in blocks:
            source = block["message_id"]
            if source not in resolved:
                return Decision("hold", f"previously recorded {block['signal']} on {source} still needs review", "R6:unresolved", dec.stage,
                                owner="ar_manager", extra={"source": source, "scope": "account",
                                                           "release": "restore the missing correspondence or review the correction, then record the outcome"})
        # A delivered offer needs a recorded outcome. The end of the account
        # cooldown cannot establish whether the customer accepted its terms.
        offered = self.store.q(
            "SELECT i.data, o.sent_day FROM outbox o JOIN items i ON i.id=o.item_id "
            "JOIN drafts d ON d.item_id=o.item_id AND d.version=o.draft_version "
            "WHERE o.customer_id=? AND o.invoice_id=? AND o.status='sent' AND d.kind='extension_offer' ORDER BY o.sent_at DESC",
            cust.id, inv.id)
        for row in offered:
            prior = json.loads(row["data"])
            for source in self._extension_requests(prior):
                if source not in resolved:
                    if self._eff(it) == row["sent_day"] and self._ctx(it, dec.to_dict()) == prior.get("ctx"):
                        return Decision("skip", "this extension was already offered today", "R11:duplicate", dec.stage)
                    return Decision("hold", f"extension offered on {row['sent_day']}, awaiting its recorded outcome", "R11:offered", dec.stage,
                                    owner="ar_manager", extra={"source": source, "scope": "invoice",
                                                               "release": "record the outcome and verify any revised due date in the ledger"})
        return dec

    @staticmethod
    def _extension_requests(data: dict) -> list[str]:
        reads = [*data.get("history", []), data["cls"]]
        return [c["message"] for c in reads if c.get("message") and "extension_request" in (c["intent"], *c.get("also", []))]

    def _h_CLASSIFIED(self, it: dict) -> None:
        tr = self._tr(it["id"])
        dec = self._decide(it)
        with tr.span("policy_decision", "policy", **dec.to_dict()):
            pass
        nxt = {"draft": "NEEDS_DRAFT", "hold": "HELD", "escalate": "ESCALATED", "skip": "SKIPPED"}[dec.action]
        if dec.action in ("hold", "escalate"):
            self._task(it, dec.owner, dec.reason)
        extra = {}
        if dec.action == "draft":
            extra["required_role"] = required_role(self.ledger.invoices[it["invoice_id"]], self.ledger.customers[it["customer_id"]], dec)
        self._set(it, nxt, decision=dec.to_dict(), **extra)

    def _ctx(self, it: dict, dec: dict | None = None) -> dict:
        inv, cust = self.ledger.invoices[it["invoice_id"]], self.ledger.customers[it["customer_id"]]
        dec = dec or it["data"]["decision"]
        return {"invoice_id": inv.id, "customer_name": cust.name, "contact_first": cust.contact.split()[0], "amount_cents": inv.amount_cents,
                "due": inv.due, "stage": dec["stage"], "kind": dec["extra"].get("kind", "reminder"), "days_overdue": dec["extra"].get("days_overdue", 0),
                "extended_due": add_days(self._eff(it), 14)}

    def _draft_facts(self, it: dict) -> str:
        """Bind approval to ledger and recipient details without putting addresses in model input."""
        inv = self.ledger.invoices[it["invoice_id"]]
        cust = self.ledger.customers[it["customer_id"]]
        return sha(inv.id, inv.customer_id, inv.amount_cents, inv.currency, inv.due, inv.status, cust.id, cust.name, cust.contact, cust.email, cust.tier)

    def _h_NEEDS_DRAFT(self, it: dict) -> None:
        facts = self._draft_facts(it)
        tr, ctx = self._tr(it["id"]), self._ctx(it)
        draft = self.drafter.run(ctx, tr)
        rev = self.reviewer.run(draft, ctx, tr)
        if not rev["ok"]:
            draft = self.drafter.run(ctx, tr, feedback="; ".join(rev["problems"]))
            rev = self.reviewer.run(draft, ctx, tr)
        if not rev["ok"]:
            self._task(it, "ar_clerk", "drafting failed review twice: " + "; ".join(rev["problems"]))
            self._set(it, "ESCALATED", reason="drafting failed review twice", problems=rev["problems"])
            return
        with self.store.tx():
            self.store.x("INSERT OR REPLACE INTO drafts VALUES(?,?,?,?,?,?,?,?,?)", it["id"], it["version"], draft["subject"], draft["body"], ctx["kind"],
                         ctx["stage"], it["data"]["required_role"], "ok", self.clock.now())
            tr.event("await_approval", "human", required_role=it["data"]["required_role"], draft_version=it["version"])
            self._set(it, "AWAITING_APPROVAL", ctx=ctx, draft_facts=facts)

    def _h_AWAITING_APPROVAL(self, it: dict) -> None:
        return None

    def _approval_ok(self, it: dict) -> dict | None:
        r = self.store.q("SELECT * FROM approvals WHERE item_id=? AND draft_version=? ORDER BY id DESC LIMIT 1", it["id"], it["version"])
        if not r or r[0]["decision"] != "approve":
            return None
        return dict(r[0]) if can_approve(r[0]["role"], it["data"]["required_role"]) else None

    def _invalidate(self, it: dict, why: str, state: str, **data) -> None:
        had_approval = bool(self.store.q("SELECT 1 FROM approvals WHERE item_id=? AND draft_version=? AND decision='approve'", it["id"], it["version"]))
        self._tr(it["id"]).event("invalidate_approval" if had_approval else "withdraw_draft", "policy", why=why)
        it["version"] += 1
        self._set(it, state, **data)

    # ---------------------------------------------------------------- re-checking before review and before handoff
    def _revalidate(self, it: dict, key: str | None = None) -> str:
        """Check today's facts against what was drafted or approved. Returns 'ok' or 'stop'; on stop the item has been moved.
        Used both for drafts waiting for a person and immediately before every provider handoff."""
        inv = self.ledger.invoices[it["invoice_id"]]

        def gate(result: str) -> None:
            self._tr(it["id"]).event("send_gate", "policy", result=result)

        if inv.status != "open":
            why = {"paid": "invoice was paid while waiting", "void": "invoice was voided while waiting"}.get(inv.status, f"invoice is now {inv.status}")
            gate(why)
            self._invalidate(it, why, "SKIPPED", reason=why)
            return "stop"
        if inv.customer_id != it["customer_id"]:
            why = "customer assignment changed"
            gate(why)
            self._invalidate(it, why, "ESCALATED", reason=why)
            self._task(it, "ar_manager", why)
            return "stop"
        if inv.amount_cents <= 0:
            why = "balance is zero; nothing left to collect" if inv.amount_cents == 0 else "balance is a credit; nothing to collect"
            gate(why)
            self._invalidate(it, why, "SKIPPED", reason=why)
            return "stop"
        if self._watermark(inv.customer_id, inv.id) != it["data"].get("watermark"):
            gate("customer wrote, or a hold was resolved, since this was drafted")
            self._invalidate(it, "new customer message or recorded resolution after the draft", "NEW")
            return "stop"
        sibling = self._unread_sibling(it)
        if sibling:
            why = f"new or changed reply on {sibling}; review the account before contacting this customer"
            gate(why)
            hold = Decision("hold", why, "R6:unread", owner="ar_clerk", extra={"scope": "account", "source": sibling, "release": "a person reads the new reply"})
            self._invalidate(it, why, "HELD", decision=hold.to_dict())
            self._task(it, hold.owner, why)
            return "stop"
        now_dec = self._decide(it, in_flight=False)  # in-flight attempts are checked separately, so a recovery never blocks itself
        if now_dec.action != "draft":
            gate(f"policy now says {now_dec.action}: {now_dec.reason}")
            self._invalidate(it, f"policy changed to {now_dec.action}", {"hold": "HELD", "escalate": "ESCALATED", "skip": "SKIPPED"}[now_dec.action],
                             decision=now_dec.to_dict())
            self._task(it, now_dec.owner, now_dec.reason)
            return "stop"
        role = required_role(inv, self.ledger.customers[inv.customer_id], now_dec)
        same_decision = (now_dec.rule, now_dec.stage, now_dec.extra.get("kind")) == (it["data"]["decision"]["rule"], it["data"]["decision"]["stage"],
                                                                                    it["data"]["decision"]["extra"].get("kind"))
        if (self._draft_facts(it) != it["data"].get("draft_facts") or role != it["data"]["required_role"] or not same_decision
                or self._ctx(it, now_dec.to_dict()) != it["data"].get("ctx")):
            why = "ledger, recipient, age, stage or approval requirement changed; generate a new draft"
            gate(why)
            self._invalidate(it, why, "NEW")
            return "stop"
        return "ok"

    def _refresh(self, item_id: str) -> None:
        """Before a run reads anything new, withdraw drafts and approvals that today's facts no longer support."""
        if not self.store.claim(item_id, self.worker, self.clock.now(), LEASE_SECS):
            return
        self._fence = self.worker
        try:
            it = self.store.item(item_id)
            if it["state"] in ("AWAITING_APPROVAL", "APPROVED"):
                self._revalidate(it)
            elif (it["state"] in ("HELD", "ESCALATED") and it["data"].get("watermark")
                  and self._watermark(it["customer_id"], it["invoice_id"]) != it["data"]["watermark"]):
                self._set(it, "NEW")
        finally:
            self._fence = None
            self.store.release(item_id, self.worker)

    def _send_ready(self, it: dict, key: str | None = None) -> str:
        """'ok', 'stop' (item moved) or 'wait' (another attempt holds the account; nothing changes)."""
        def gate(result: str) -> None:
            self._tr(it["id"]).event("send_gate", "policy", result=result)

        if not self._approval_ok(it):
            gate("no valid approval for this draft version")
            self._set(it, "AWAITING_APPROVAL")
            return "stop"
        if self._revalidate(it) != "ok":
            return "stop"
        if self._in_flight(it["customer_id"], exclude=key):
            return "wait"
        return "ok"

    # ---------------------------------------------------------------- handoff
    def _facts_at_handoff(self, it: dict, ap: dict) -> dict:
        inv, cust = self.ledger.invoices[it["invoice_id"]], self.ledger.customers[it["customer_id"]]
        return {"amount_cents": inv.amount_cents, "invoice_status": inv.status, "customer_email": cust.email, "currency": inv.currency,
                "decision": {k: it["data"]["decision"][k] for k in ("rule", "stage")}, "required_role": it["data"]["required_role"],
                "approved_by": ap["approver"], "approver_role": ap["role"], "business_day": self.today()}

    def _h_APPROVED(self, it: dict) -> None:
        tr, inv = self._tr(it["id"]), self.ledger.invoices[it["invoice_id"]]
        cust = self.ledger.customers[inv.customer_id]
        d = self.store.q("SELECT * FROM drafts WHERE item_id=? AND version=?", it["id"], it["version"])[0]
        dec = it["data"]["decision"]
        key = attempt_key(inv.id, dec["stage"], dec["extra"].get("kind"), cust.email, d["subject"], d["body"])
        verdict = self._send_ready(it, key)
        if verdict != "ok":
            return
        prior = self.store.q("SELECT * FROM outbox WHERE key=?", key)
        if prior and prior[0]["status"] == "sent":
            tr.event("send_gate", "policy", result="this exact message was already delivered; not sending it again")
            self._set(it, "SKIPPED", reason="already delivered (same attempt)")
            return
        ap = self._approval_ok(it)
        with self.store.tx():
            try:
                self.store.x("INSERT INTO outbox(key,item_id,run_id,customer_id,invoice_id,to_addr,subject,body,payload_hash,status,created,draft_version,facts) "
                             "VALUES(?,?,?,?,?,?,?,?,?,'pending',?,?,?) ON CONFLICT(key) DO UPDATE SET item_id=excluded.item_id, run_id=excluded.run_id, "
                             "status='pending', attempts=0, created=excluded.created, draft_version=excluded.draft_version, facts=excluded.facts WHERE outbox.status='failed'",
                             key, it["id"], it["run_id"], inv.customer_id, inv.id, cust.email, d["subject"], d["body"], payload_hash(cust.email, d["subject"], d["body"]),
                             self.clock.now(), it["version"], json.dumps(self._facts_at_handoff(it, ap), sort_keys=True))
            except sqlite3.IntegrityError:
                return  # another worker reserved the account first; this item waits
            row = self.store.q("SELECT item_id, status FROM outbox WHERE key=?", key)[0]
            if row["item_id"] != it["id"] or row["status"] != "pending":
                return
            tr.event("reserve_account", "policy", key=key)
            tr.event("send_gate", "policy", result="approved, unchanged, still owed, account reserved: sending")
            self._set(it, "SENDING", key=key)

    def _abandon(self, key: str, why: str) -> None:
        """Release the account reservation of an attempt that is known not to have been delivered."""
        self.store.x("UPDATE outbox SET status='failed' WHERE key=? AND status='pending' AND attempts=0", key)
        self.store.event("", None, self.clock.now(), "attempt_released", {"key": key, "why": why})

    def _try_accept(self, it: dict, row: dict, gid: str | None, recovered: bool = False, *, manual_note: str | None = None) -> bool:
        """Use the same receipt checks for direct acceptance, recovery and manual reconciliation."""
        key = row["key"]
        receipt = self.gateway.receipt(key) if gid else None
        if (not gid or not receipt or receipt.get("id") != gid or receipt.get("key") != key
                or receipt.get("payload_hash") != row["payload_hash"] or row["item_id"] != it["id"]
                or row["draft_version"] != it["version"] or row["payload_hash"] != payload_hash(row["to_addr"], row["subject"], row["body"])):
            return False
        # Compare with the original approved version. A later balance or address change
        # must not rewrite the facts of an already accepted handoff.
        decision = it["data"]["decision"]
        draft = self.store.q("SELECT subject, body FROM drafts WHERE item_id=? AND version=?", it["id"], it["version"])
        if (not draft or key != it["data"].get("key") or row["customer_id"] != it["customer_id"]
                or row["invoice_id"] != it["invoice_id"] or row["run_id"] != it["run_id"]
                or any(receipt.get(field, row[col]) != row[col] for field, col in (("to", "to_addr"), ("subject", "subject"), ("body", "body")))
                or key != attempt_key(it["invoice_id"], decision["stage"], decision["extra"].get("kind"),
                                      row["to_addr"], draft[0]["subject"], draft[0]["body"])):
            return False
        if manual_note is not None and not manual_note.strip():
            raise ValueError("record how provider acceptance was verified")
        with self.store.tx():
            if not self._accept(it, key, receipt, gid):
                return False
            if recovered:
                self._tr(it["id"]).event("send_recovered", "tool", gateway_id=gid, key=key)
        return True

    def _accept(self, it: dict, key: str, receipt: dict, gid: str) -> bool:
        """Persist the verified receipt and item transition in one transaction."""
        ts = receipt.get("accepted_at") or self.business.now()
        day = datetime.fromtimestamp(ts, UTC).date().isoformat()
        with self.store.tx():
            updated = self.store.x("UPDATE outbox SET status='sent', gateway_id=?, sent_at=?, sent_day=? "
                                   "WHERE key=? AND item_id=? AND draft_version=? AND status IN ('pending','unknown')",
                                   gid, ts, day, key, it["id"], it["version"])
            if not updated.rowcount:
                return False
            it["next_at"] = 0
            self._set(it, "SENT", gateway_id=gid)
        return True

    def _unknown(self, it: dict, key: str, why: str) -> None:
        with self.store.tx():  # one commit: a crash cannot leave the attempt 'unknown' while the item still says SENDING
            self.store.x("UPDATE outbox SET status='unknown' WHERE key=? AND status='pending'", key)
            self._tr(it["id"]).event("reconcile", "policy", result=why)
            self._task(it, "ar_manager", why)
            self._set(it, "RECONCILING", reason=why)

    def _h_SENDING(self, it: dict) -> None:
        tr, key = self._tr(it["id"]), it["data"]["key"]
        ob = dict(self.store.q("SELECT * FROM outbox WHERE key=?", key)[0])
        if ob["draft_version"] != it["version"] or ob["item_id"] != it["id"]:
            if ob["attempts"] or ob["status"] == "unknown":
                self._unknown(it, key, "the attempted handoff does not match the reviewed draft")
                return
            tr.event("send_gate", "policy", result="outbox row does not match the approved draft; back to approval")
            self._abandon(key, "attempt does not belong to the approved draft")
            self._set(it, "AWAITING_APPROVAL")
            return
        if ob["status"] == "failed":
            tr.event("send_gate", "policy", result="this attempt was released; back to approval")
            self._set(it, "AWAITING_APPROVAL")
            return

        # A process may have died inside send(). Reconcile before applying newer
        # ledger facts. Never let a changed balance free an uncertain reservation.
        gid = self.gateway.find(key)
        if gid or ob["attempts"] or ob["status"] == "unknown":
            if not self._try_accept(it, ob, gid, recovered=True):
                self._unknown(it, key, "prior handoff has no matching receipt; the account stays reserved")
            return

        for attempt in range(self.max_send_attempts):
            if self._send_ready(it, key) != "ok":
                self._abandon(key, "send checks failed before handoff")
                return
            draft = self.store.q("SELECT * FROM drafts WHERE item_id=? AND version=?", it["id"], it["version"])[0]
            recipient = self.ledger.customers[it["customer_id"]].email
            if (payload_hash(recipient, draft["subject"], draft["body"]) != ob["payload_hash"]
                    or payload_hash(ob["to_addr"], ob["subject"], ob["body"]) != ob["payload_hash"]):
                self._abandon(key, "queued message differs from the approved draft")
                self._invalidate(it, "queued message differs from approved draft", "NEW")
                return
            # Commit the possibility of acceptance before calling the provider.
            # Only a definitive failure may clear this marker for a retry.
            claimed = self.store.x("UPDATE outbox SET attempts=1 WHERE key=? AND status='pending' AND attempts=0 AND item_id=? "
                                   "AND EXISTS (SELECT 1 FROM items WHERE id=? AND state='SENDING' AND lease_owner=? AND lease_until>?)",
                                   key, it["id"], it["id"], self.worker, self.clock.now())
            if not claimed.rowcount:
                return
            recovered = False
            try:
                with tr.span("send", "tool", key=key, attempt=attempt + 1) as s:
                    s.set(outcome="failed")
                    try:
                        gid = self.gateway.send(key, ob["to_addr"], ob["subject"], ob["body"])
                    except AmbiguousOutcome:
                        s.set(outcome="unknown")
                        raise
                    s.set(gateway_id=gid, outcome="accepted")
            except AmbiguousOutcome:
                # Wait for receipt visibility, without sending a second time.
                gid = self.gateway.find(key)
                if not gid:
                    self.sleep(0.5 * 2 ** attempt)
                    gid = self.gateway.find(key)
                recovered = True
            except TransientError:
                self.store.x("UPDATE outbox SET attempts=0 WHERE key=? AND status='pending' AND item_id=?", key, it["id"])
                self.sleep(0.5 * 2 ** attempt)
                continue
            self._fault("after_gateway_before_mark")
            if not self._try_accept(it, ob, gid, recovered=recovered):
                self._unknown(it, key, "no matching provider receipt; reconcile before contacting this account again")
            return

        with self.store.tx():
            self._abandon(key, "gateway failures; nothing was delivered")
            it["attempts"] += 1
            it["next_at"] = self.clock.now() + 60 * 2 ** it["attempts"]
            if it["attempts"] >= 3:
                self._task(it, "ar_clerk", "mail gateway kept failing")
                self._set(it, "FAILED", reason="gateway failures")
            else:
                tr.event("send_gate", "policy", result="gateway failed; will re-run every send check before the next attempt")
                self._set(it, "APPROVED")

    def _h_RECONCILING(self, it: dict) -> None:
        key = it["data"]["key"]
        ob = dict(self.store.q("SELECT * FROM outbox WHERE key=?", key)[0])
        self._try_accept(it, ob, self.gateway.find(key), recovered=True)

    def reconcile(self, item_id: str, who: str, role: str, outcome: str, note: str = "") -> dict:
        """A person settles an unconfirmed delivery. 'not_delivered' frees the account and requires a fresh approval; nothing is retried blindly."""
        if "approve_high" not in ROLE_PERMS.get(role, set()):
            raise PermissionDenied("only a manager can reconcile an unconfirmed delivery")
        with self.store.tx():
            it = self.store.item(item_id)
            if it["state"] != "RECONCILING":
                raise StaleApproval(f"item is {it['state']}, not awaiting reconciliation")
            key = it["data"]["key"]
            if not isinstance(note, str):
                raise ValueError("the reconciliation note must be text")
            if outcome == "not_delivered":
                if self.gateway.find(key) or self.gateway.receipt(key):
                    raise StaleApproval("provider evidence exists; the attempt cannot be released")
                if not note.strip():
                    raise ValueError("record the evidence that the provider did not accept this message")
                self.store.x("UPDATE outbox SET status='failed' WHERE key=?", key)
                self._tr(item_id).event("reconcile", "human", result=f"{who} confirmed nothing was delivered: {note}")
                it["version"] += 1
                self._set(it, "NEW")
            elif outcome == "delivered":
                ob = dict(self.store.q("SELECT * FROM outbox WHERE key=?", key)[0])
                if not self._try_accept(it, ob, self.gateway.find(key), recovered=True, manual_note=note):
                    raise StaleApproval("a matching provider receipt is required before recording delivery")
                self._tr(item_id).event("reconcile", "human", result=f"{who} verified provider acceptance: {note}")
            else:
                raise ValueError("outcome must be delivered or not_delivered")
            return {"item": item_id, "state": it["state"]}

    # ---------------------------------------------------------------- people
    def decide_approval(self, item_id: str, approver: str, role: str, decision: str, note: str = "", version: int | None = None) -> dict:
        with self.store.tx():
            it = self.store.item(item_id)
            if it["state"] != "AWAITING_APPROVAL":
                raise StaleApproval(f"item is {it['state']}, not awaiting approval")
            if version is not None and version != it["version"]:
                raise StaleApproval(f"draft is at version {it['version']}, you reviewed {version}")
            if not can_approve(role, it["data"]["required_role"]):
                raise PermissionDenied(f"role '{role}' cannot decide this draft (needs {it['data']['required_role']})")
            if approver.strip().casefold() in {e.strip().casefold() for e in it["data"].get("editors", [])}:
                raise PermissionDenied("anyone who edited this draft cannot approve it")
            if decision not in ("approve", "reject"):
                raise ValueError("decision must be approve or reject")
            self.store.x("INSERT INTO approvals(item_id,draft_version,approver,role,decision,note,ts) VALUES(?,?,?,?,?,?,?)",
                         item_id, it["version"], approver, role, decision, note, self.clock.now())
            self._tr(item_id).event("approval", "human", approver=approver, role=role, decision=decision, note=note)
            self._set(it, "APPROVED" if decision == "approve" else "REJECTED", **({"reject_note": note} if decision == "reject" else {}))
            return {"item": item_id, "state": it["state"]}

    def edit_draft(self, item_id: str, editor: str, role: str, subject: str, body: str, version: int | None = None) -> dict:
        """Edits are compare-and-set on the version the editor saw, in one transaction. Free text may not add payment terms."""
        if "edit" not in ROLE_PERMS.get(role, set()):
            raise PermissionDenied(f"role '{role}' cannot edit drafts")
        with self.store.tx():
            it = self.store.item(item_id)
            if it["state"] != "AWAITING_APPROVAL":
                raise StaleApproval(f"item is {it['state']}")
            if version is not None and version != it["version"]:
                raise StaleApproval(f"draft is at version {it['version']}, you edited version {version}; reload to see the newer text")
            tr = self._tr(item_id)
            rev = self.reviewer.run({"subject": subject, "body": body}, it["data"]["ctx"], tr)
            if not rev["ok"]:
                raise ReviewFailed(rev["problems"])
            it["version"] += 1
            self.store.x("INSERT INTO drafts VALUES(?,?,?,?,?,?,?,?,?)", item_id, it["version"], subject, body, it["data"]["ctx"]["kind"],
                         it["data"]["ctx"]["stage"], it["data"]["required_role"], "ok", self.clock.now())
            self._set(it, "AWAITING_APPROVAL", editors=sorted(set(it["data"].get("editors", [])) | {editor.strip()}))
            return {"item": item_id, "version": it["version"]}

    def resolve(self, customer_id: str, message_id: str, who: str, role: str, note: str = "", *, revision: str | None = None) -> dict:
        """A person records that a customer message no longer blocks contact. The rules run again for that customer's items;
        the result is a draft for review, never a send."""
        if "resolve" not in ROLE_PERMS.get(role, set()):
            raise PermissionDenied(f"role '{role}' cannot resolve a hold")
        if not isinstance(note, str) or not note.strip():
            raise ValueError("a resolution needs a note saying what was checked")
        moved = []
        with self.store.tx():
            messages = [m for m in self.ledger.messages if m.customer_id == customer_id and m.id == message_id]
            if not messages:
                raise KeyError(message_id)
            if len(messages) != 1:
                raise StaleApproval("message identity is ambiguous")
            message = messages[0]
            digest = sha(message.invoice_id, message.received, message.body)
            # Resolving changes the watermark. A retried request with the exact
            # previously reviewed revision must not revoke a later approval.
            if revision and self.store.q(
                "SELECT 1 FROM resolution_reviews h JOIN resolutions r USING(customer_id,message_id,body_hash) "
                "WHERE h.customer_id=? AND h.message_id=? AND h.body_hash=? AND h.reviewed=?",
                customer_id, message_id, digest, revision,
            ):
                return {"customer": customer_id, "message": message_id, "reassessed": [], "already_resolved": True}
            # API callers must supply the snapshot they opened. The in-process
            # fixture can also use the most recent classified snapshot directly.
            reviewed = self.store.q("SELECT run_id, invoice_id, data FROM items WHERE customer_id=? AND (invoice_id=? OR ? IS NULL)",
                                    customer_id, message.invoice_id, message.invoice_id)
            for row in reviewed:
                data = json.loads(row["data"])
                snapshot = data.get("watermark")
                if not snapshot or (revision is not None and snapshot != revision):
                    continue
                if not any(c.get("message") == message_id for c in [data.get("cls", {}), *data.get("history", [])]):
                    continue
                if snapshot == self._watermark(customer_id, row["invoice_id"]):
                    break
            else:
                raise StaleApproval("correspondence changed or was never reviewed; refresh the account before resolving")
            if message_id in self._resolved(customer_id):
                return {"customer": customer_id, "message": message_id, "reassessed": [], "already_resolved": True}
            self.store.x("INSERT INTO resolution_reviews(customer_id,message_id,body_hash,reviewed,resolver,ts) VALUES(?,?,?,?,?,?)",
                         customer_id, message_id, digest, snapshot, who, self.clock.now())
            self.store.x("INSERT INTO resolutions(customer_id,message_id,body_hash,resolver,role,note,ts) VALUES(?,?,?,?,?,?,?) "
                         "ON CONFLICT(customer_id,message_id) DO UPDATE SET body_hash=excluded.body_hash, resolver=excluded.resolver, "
                         "role=excluded.role, note=excluded.note, ts=excluded.ts",
                         customer_id, message_id, digest, who, role, note, self.clock.now())
            self.store.x("DELETE FROM unresolved_contacts WHERE customer_id=? AND message_id=?", customer_id, message_id)
            self.store.event(row["run_id"], None, self.clock.now(), "resolution_recorded",
                             {"customer": customer_id, "message": message_id, "revision": digest, "reviewed": snapshot,
                              "resolver": who, "role": role, "note": self.masker.text(note)})
            for row in self.store.q("SELECT id FROM items WHERE customer_id=? AND state IN ('HELD','ESCALATED','AWAITING_APPROVAL','APPROVED')", customer_id):
                it = self.store.item(row["id"])
                self._tr(it["id"]).event("resolution", "human", resolver=who, role=role, message=message_id, note=note)
                it["version"] += 1
                self._set(it, "NEW")
                moved.append(it["id"])
        return {"customer": customer_id, "message": message_id, "reassessed": moved}


def check_invariants(store: Store, gateway, ledger: Ledger, strict: bool = False, cooldown_days: int = 3) -> list[str]:
    """Properties that must hold in every run, however it was interrupted or perturbed. Checked against what was actually
    DELIVERED, not against what the engine believes it did, and against the facts recorded at the moment of handoff,
    so a payment that posts an hour later does not turn a correct send into a violation. `strict` also requires that every
    delivery has been recorded (use it once recovery has finished)."""
    bad = []
    keys = [d["key"] for d in gateway.deliveries]
    if len(keys) != len(set(keys)):
        bad.append("duplicate delivery for one idempotency key")
    for dlv in gateway.deliveries:
        ob = store.q("SELECT * FROM outbox WHERE key=?", dlv["key"])
        if not ob:
            bad.append(f"delivery without outbox row: {dlv['key']}")
            continue
        ob = ob[0]
        it = store.item(ob["item_id"])
        facts = json.loads(ob["facts"] or "{}")
        ap = store.q("SELECT * FROM approvals WHERE item_id=? AND draft_version=? AND decision='approve' ORDER BY id DESC LIMIT 1", it["id"], ob["draft_version"])
        if not ap:
            bad.append(f"delivery without an approval of the exact draft version: {it['id']}")
        elif not can_approve(ap[0]["role"], facts.get("required_role", it["data"].get("required_role", "ar_manager"))):
            bad.append(f"approved by insufficient role: {it['id']}")
        dr = store.q("SELECT * FROM drafts WHERE item_id=? AND version=?", it["id"], ob["draft_version"])
        if not dr or dlv["body"] != dr[0]["body"] or dlv["subject"] != dr[0]["subject"]:
            bad.append(f"delivered text differs from the approved draft: {it['id']}")
        if dlv["to"] != facts.get("customer_email"):
            bad.append(f"delivered to an address that is not the customer's at handoff: {it['id']}")
        if f"${facts.get('amount_cents', 0) / 100:,.2f}" not in dlv["body"] or facts.get("amount_cents", 0) <= 0:
            bad.append(f"amount in delivered text differs from the ledger at handoff: {ob['invoice_id']}")
        if facts.get("invoice_status") != "open":
            bad.append(f"sent for an invoice that was not open at handoff: {ob['invoice_id']}")
        if strict:
            if ob["status"] != "sent" or it["state"] != "SENT":
                bad.append(f"delivered but never recorded: {it['id']}")
            if not dlv.get("id") or ob["gateway_id"] != dlv["id"] or it["data"].get("gateway_id") != dlv["id"]:
                bad.append(f"provider receipt id mismatch: {it['id']}")
            if ob["payload_hash"] != dlv.get("payload_hash") or ob["payload_hash"] != payload_hash(dlv["to"], dlv["subject"], dlv["body"]):
                bad.append(f"provider receipt payload mismatch: {it['id']}")
    if strict:
        recorded = [r["key"] for r in store.q("SELECT key FROM outbox WHERE status='sent'")]
        if sorted(recorded) != sorted(keys):
            bad.append("recorded sends differ from provider acceptances")
    sent = store.q("SELECT run_id r, customer_id c, sent_day d, key k FROM outbox WHERE status='sent' ORDER BY sent_day")
    by_c: dict[str, list[tuple[str, str]]] = {}
    for r in sent:
        by_c.setdefault(r["c"], []).append((r["d"], r["k"]))
    for c, rows in by_c.items():
        days = sorted(d for d, _ in rows)
        for a, b in zip(days, days[1:], strict=False):
            if (datetime.fromisoformat(b) - datetime.fromisoformat(a)).days < cooldown_days:
                bad.append(f"customer {c} accepted two messages within {cooldown_days} days ({a}, {b})")
    per_run: dict[tuple[str, str], int] = {}
    for r in sent:
        per_run[(r["r"], r["c"])] = per_run.get((r["r"], r["c"]), 0) + 1
    for c, n in per_run.items():
        if n > 1:
            bad.append(f"customer {c[1]} received {n} messages in run {c[0]}")
    return bad
