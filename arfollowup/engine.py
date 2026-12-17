"""The durable run engine. A run is a set of items (one per invoice); each item is a state machine whose every
transition is committed before the next step. Kill the process anywhere and a new worker picks up where it stopped,
without losing work and without sending the same email twice."""
from __future__ import annotations

from collections.abc import Callable

from . import AS_OF
from .agents import ClassifierAgent, DrafterAgent, ReviewerAgent
from .data import Ledger
from .mail import DeliveryGateway, MailGateway, TransientError
from .models import Model
from .policy import decide, required_role
from .store import Store
from .trace import Tracer
from .schema import ROLE_PERMS, Classification, can_approve, Decision
from .util import Clock, Masker, add_days, sha

TERMINAL = {"SKIPPED", "HELD", "ESCALATED", "REJECTED", "SENT", "FAILED"}
LEASE_SECS = 300


def send_key(invoice_id: str, stage: int, kind: str | None) -> str:
    """Idempotency key: one reminder per invoice, stage and kind, across runs."""
    return sha(invoice_id, stage, kind)[:32]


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
                 prompt: str = "v2", faults: dict | None = None, sleep: Callable[[float], None] | None = None, max_send_attempts: int = 3, cooldown_days: int = 3):
        self.store, self.ledger, self.model, self.gateway = store, ledger, model, gateway
        self.clock, self.worker, self.prompt = clock or Clock(), worker, prompt
        self.faults, self.sleep, self.max_send_attempts = dict(faults or {}), sleep or (lambda s: None), max_send_attempts
        self.cooldown_days = cooldown_days
        self.classifier, self.drafter = ClassifierAgent(model, prompt), DrafterAgent(model)
        self.reviewer = ReviewerAgent([c.name for c in ledger.customers.values()])
        self.steps = 0
        self._fence: str | None = None

    @property
    def masker(self) -> Masker:
        return Masker(self.ledger.contact_names())  # rebuilt each time so contacts added later are covered

    def _recent(self) -> list[tuple[str, str]]:
        """Who was contacted and when. Read from the outbox, so the cooldown survives a restart."""
        rows = self.store.q("SELECT i.customer_id c, o.sent_day d FROM outbox o JOIN items i ON i.id=o.item_id WHERE o.status='sent' AND o.sent_day IS NOT NULL")
        return list(self.ledger.recent_outbound) + [(r["c"], r["d"]) for r in rows]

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
        for iid in ids:  # phase A: read every reply first, because one customer's dispute holds its other invoices
            self._advance(iid, stop_at="CLASSIFIED")
        for iid in ids:
            self._advance(iid)
        return self.status(run_id)

    def status(self, run_id: str) -> dict:
        items = self.store.items(run_id)
        counts: dict[str, int] = {}
        for i in items:
            counts[i["state"]] = counts.get(i["state"], 0) + 1
        waiting = [i["id"] for i in items if i["state"] == "AWAITING_APPROVAL"]
        open_ = [i for i in items if i["state"] not in TERMINAL and i["state"] != "AWAITING_APPROVAL"]
        status = "DONE" if not waiting and not open_ else "PAUSED" if waiting and not open_ else "RUNNING"
        self.store.x("UPDATE runs SET status=? WHERE id=?", status, run_id)
        return {"run_id": run_id, "status": status, "counts": counts, "awaiting_approval": waiting}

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
                if self.store.item(item_id)["state"] == before and before != "SENDING":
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

    # ---------------------------------------------------------------- handlers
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
            cls = self.classifier.run(msg.body, tr)
        history = []
        for old in self.ledger.messages_for(inv.customer_id, inv.id)[:-1]:  # an older threat is not erased by a newer "thanks"
            with tr.span("classify_earlier_reply", "model", message=old.id) as sp:
                hc = self.model.classify(old.body, self.prompt)
                sp.set(intent=hc.intent, confidence=hc.confidence)
            history.append(hc.to_dict())
        self._set(it, "CLASSIFIED", cls=cls.to_dict(), history=history, watermark=watermark,
                  reply=msg.body if msg else None)

    def _watermark(self, customer_id: str, invoice_id: str) -> str:
        """Include edits, late arrivals and same-day messages, without storing the raw text in a trace."""
        return sha([(m.id, m.received, m.invoice_id, m.body) for m in self.ledger.messages_for(customer_id, invoice_id)])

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

    def _decide(self, it: dict) -> Decision:
        inv, cust = self.ledger.invoices[it["invoice_id"]], self.ledger.customers[it["customer_id"]]
        run_asof = self.store.q("SELECT as_of FROM runs WHERE id=?", it["run_id"])[0]["as_of"]
        hist = [Classification(**h) for h in it["data"].get("history", [])]
        return decide(inv, cust, Classification(**it["data"]["cls"]), self._siblings(it), self._recent(), run_asof, hist, self.cooldown_days)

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

    def _ctx(self, it: dict) -> dict:
        inv, cust = self.ledger.invoices[it["invoice_id"]], self.ledger.customers[it["customer_id"]]
        dec = it["data"]["decision"]
        as_of = self.store.q("SELECT as_of FROM runs WHERE id=?", it["run_id"])[0]["as_of"]
        return {"invoice_id": inv.id, "customer_name": cust.name, "contact_first": cust.contact.split()[0], "amount_cents": inv.amount_cents,
                "due": inv.due, "stage": dec["stage"], "kind": dec["extra"].get("kind", "reminder"), "days_overdue": dec["extra"].get("days_overdue", 0),
                "extended_due": add_days(as_of, 14)}

    def _draft_facts(self, it: dict) -> str:
        """Bind approval to ledger and recipient details without putting addresses in model input."""
        inv = self.ledger.invoices[it["invoice_id"]]
        cust = self.ledger.customers[it["customer_id"]]
        return sha(inv.id, inv.customer_id, inv.amount_cents, inv.currency, inv.due, cust.id, cust.name, cust.contact, cust.email, cust.tier)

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
        self._tr(it["id"]).event("invalidate_approval", "policy", why=why)
        it["version"] += 1
        self._set(it, state, **data)

    def _send_ready(self, it: dict, key: str) -> bool:
        """Check facts before queueing and before every new handoff, including restarts and immediate retries."""
        inv = self.ledger.invoices[it["invoice_id"]]

        def gate(result: str) -> None:
            self._tr(it["id"]).event("send_gate", "policy", result=result)

        if not self._approval_ok(it):
            gate("no valid approval for this draft version")
            self._set(it, "AWAITING_APPROVAL")
            return False
        if inv.status != "open":
            gate("invoice was paid while waiting")
            self._set(it, "SKIPPED", reason="paid before send")
            return False
        if inv.customer_id != it["customer_id"] or inv.amount_cents <= 0:
            why = "customer assignment changed or balance is not positive"
            gate(why)
            self._invalidate(it, why, "ESCALATED", reason=why)
            self._task(it, "ar_manager", why)
            return False
        if self._watermark(inv.customer_id, inv.id) != it["data"].get("watermark"):
            gate("customer wrote since the draft was approved")
            self._invalidate(it, "new customer message arrived after approval", "NEW")
            return False
        sibling = self._unread_sibling(it)
        if sibling:
            why = f"new or changed reply on {sibling}; review the account before contacting this customer"
            gate(why)
            hold = Decision("hold", why, "R6:unread", owner="ar_clerk")
            self._invalidate(it, why, "HELD", decision=hold.to_dict())
            self._task(it, hold.owner, why)
            return False
        now_dec = self._decide(it)
        if now_dec.action != "draft":
            gate(f"policy now says {now_dec.action}: {now_dec.reason}")
            self._invalidate(it, f"policy changed to {now_dec.action}", {"hold": "HELD", "escalate": "ESCALATED", "skip": "SKIPPED"}[now_dec.action],
                             decision=now_dec.to_dict())
            self._task(it, now_dec.owner, now_dec.reason)
            return False
        role = required_role(inv, self.ledger.customers[inv.customer_id], now_dec)
        if (self._draft_facts(it) != it["data"].get("draft_facts") or role != it["data"]["required_role"]
                or now_dec.to_dict() != it["data"]["decision"]):
            why = "ledger, recipient or approval requirement changed; generate a new draft"
            gate(why)
            self._invalidate(it, why, "NEW")
            return False
        done = self.store.q("SELECT status FROM outbox WHERE key=?", key)
        if done and done[0]["status"] == "sent":
            gate("this reminder was already sent")
            self._set(it, "SKIPPED", reason="already sent (idempotency key)")
            return False
        return True

    def _h_APPROVED(self, it: dict) -> None:
        tr, inv = self._tr(it["id"]), self.ledger.invoices[it["invoice_id"]]
        key = send_key(inv.id, it["data"]["decision"]["stage"], it["data"]["decision"]["extra"].get("kind"))

        def gate(result: str) -> None:
            tr.event("send_gate", "policy", result=result)

        pend = self.store.q("SELECT * FROM outbox WHERE key=? AND item_id=? AND draft_version=?", key, it["id"], it["version"])
        if pend and self.gateway.find(key):  # delivered by an earlier attempt that never recorded it: finish, do not re-judge
            gate("already delivered under this key; recording it")
            self._set(it, "SENDING", key=key)
            return
        if not self._send_ready(it, key):
            return
        d = self.store.q("SELECT * FROM drafts WHERE item_id=? AND version=?", it["id"], it["version"])[0]
        with self.store.tx():
            # a pending row left by an earlier failed attempt is overwritten with the draft approved NOW
            self.store.x("INSERT INTO outbox(key,item_id,to_addr,subject,body,status,created,draft_version) VALUES(?,?,?,?,?,'pending',?,?) "
                         "ON CONFLICT(key) DO UPDATE SET item_id=excluded.item_id, to_addr=excluded.to_addr, subject=excluded.subject, "
                         "body=excluded.body, draft_version=excluded.draft_version WHERE outbox.status='pending'",
                         key, it["id"], self.ledger.customers[inv.customer_id].email, d["subject"], d["body"], self.clock.now(), it["version"])
            gate("approved, unchanged, still owed: sending")
            self._set(it, "SENDING", key=key)

    def _h_SENDING(self, it: dict) -> None:
        tr, key = self._tr(it["id"]), it["data"]["key"]
        ob = self.store.q("SELECT * FROM outbox WHERE key=?", key)[0]
        if ob["draft_version"] != it["version"] or ob["item_id"] != it["id"]:
            tr.event("send_gate", "policy", result="outbox row does not match the approved draft; back to approval")
            self._set(it, "AWAITING_APPROVAL")
            return
        gid, recovered = self.gateway.find(key), False
        if gid:
            recovered = True
        else:
            for attempt in range(self.max_send_attempts):
                if not self._send_ready(it, key):
                    return
                draft = self.store.q("SELECT * FROM drafts WHERE item_id=? AND version=?", it["id"], it["version"])[0]
                recipient = self.ledger.customers[it["customer_id"]].email
                if (ob["to_addr"], ob["subject"], ob["body"]) != (recipient, draft["subject"], draft["body"]):
                    self._invalidate(it, "queued message differs from approved draft", "NEW")
                    return
                try:
                    with tr.span("send", "tool", key=key, attempt=attempt + 1) as s:
                        gid = self.gateway.send(key, ob["to_addr"], ob["subject"], ob["body"])
                        s.set(gateway_id=gid)
                    break
                except TransientError:
                    self.sleep(0.5 * 2 ** attempt)
                    gid = self.gateway.find(key)
                    if gid:
                        recovered = True
                        break
            if not gid:
                it["attempts"] += 1
                it["next_at"] = self.clock.now() + 60 * 2 ** it["attempts"]
                if it["attempts"] >= 3:
                    self._task(it, "ar_clerk", "mail gateway kept failing")
                    self._set(it, "FAILED", reason="gateway failures")
                else:
                    tr.event("send_gate", "policy", result="gateway failed; will re-run every send check before the next attempt")
                    self._set(it, "APPROVED")  # not SENDING: the paid / new-message / policy checks run again on retry
                return
        self._fault("after_gateway_before_mark")  # the nasty window: delivered, not yet recorded
        if recovered:
            tr.event("send_recovered", "tool", gateway_id=gid, key=key)
        with self.store.tx():
            run_asof = self.store.q("SELECT as_of FROM runs WHERE id=?", it["run_id"])[0]["as_of"]
            self.store.x("UPDATE outbox SET status='sent', gateway_id=?, sent_at=?, sent_day=?, attempts=attempts+1 WHERE key=?", gid, self.clock.now(), run_asof, key)
            it["next_at"] = 0
            self._set(it, "SENT", gateway_id=gid)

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

    def edit_draft(self, item_id: str, editor: str, role: str, subject: str, body: str) -> dict:
        if "edit" not in ROLE_PERMS.get(role, set()):
            raise PermissionDenied(f"role '{role}' cannot edit drafts")
        with self.store.tx():
            it = self.store.item(item_id)
            if it["state"] != "AWAITING_APPROVAL":
                raise StaleApproval(f"item is {it['state']}")
            tr = self._tr(item_id)
            rev = self.reviewer.run({"subject": subject, "body": body}, it["data"]["ctx"], tr)
            if not rev["ok"]:
                raise ReviewFailed(rev["problems"])
            it["version"] += 1
            self.store.x("INSERT INTO drafts VALUES(?,?,?,?,?,?,?,?,?)", item_id, it["version"], subject, body, it["data"]["ctx"]["kind"],
                         it["data"]["ctx"]["stage"], it["data"]["required_role"], "ok", self.clock.now())
            self._set(it, "AWAITING_APPROVAL", editors=sorted(set(it["data"].get("editors", [])) | {editor.strip()}))
            return {"item": item_id, "version": it["version"]}


def check_invariants(store: Store, gateway: MailGateway, ledger: Ledger) -> list[str]:
    """Properties that must hold in every run, however it was interrupted or perturbed. Checked against what was
    actually DELIVERED, not against what the engine believes it did."""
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
        ap = store.q("SELECT * FROM approvals WHERE item_id=? AND draft_version=? AND decision='approve' ORDER BY id DESC LIMIT 1", it["id"], ob["draft_version"])
        if not ap:
            bad.append(f"delivery without an approval of the exact draft version: {it['id']}")
        elif not can_approve(ap[0]["role"], it["data"].get("required_role", "ar_manager")):
            bad.append(f"approved by insufficient role: {it['id']}")
        dr = store.q("SELECT * FROM drafts WHERE item_id=? AND version=?", it["id"], ob["draft_version"])
        if not dr or dlv["body"] != dr[0]["body"] or dlv["subject"] != dr[0]["subject"]:
            bad.append(f"delivered text differs from the approved draft: {it['id']}")
        inv = ledger.invoices[it["invoice_id"]]
        if dlv["to"] != ledger.customers[inv.customer_id].email:
            bad.append(f"delivered to an address that is not the customer's: {it['id']}")
        if f"${inv.amount_cents / 100:,.2f}" not in dlv["body"]:
            bad.append(f"amount in delivered text differs from ledger: {inv.id}")
        if inv.status != "open":
            bad.append(f"sent for an invoice that is not open: {inv.id}")
    sent_by_cust: dict[str, int] = {}
    for r in store.q("SELECT i.run_id r, i.customer_id c FROM outbox o JOIN items i ON i.id=o.item_id WHERE o.status='sent'"):
        sent_by_cust[(r["r"], r["c"])] = sent_by_cust.get((r["r"], r["c"]), 0) + 1
    for c, n in sent_by_cust.items():
        if n > 1:
            bad.append(f"customer {c[1]} received {n} messages in run {c[0]}")
    return bad
