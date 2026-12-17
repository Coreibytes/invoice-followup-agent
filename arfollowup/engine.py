"""The durable run engine. A run is a set of items (one per invoice); each item is a state machine whose every
transition is committed before the next step. Kill the process anywhere and a new worker picks up where it stopped,
without losing work and without sending the same email twice (ADR 2, 3)."""
from __future__ import annotations

import time
from collections.abc import Callable

from . import AS_OF
from .agents import ClassifierAgent, DrafterAgent, ReviewerAgent
from .data import Ledger
from .mail import MailGateway, TransientError
from .models import Model
from .policy import decide, required_role
from .store import Store
from .trace import Tracer
from .schema import ROLE_PERMS, Classification, Decision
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
    def __init__(self, store: Store, ledger: Ledger, model: Model, gateway: MailGateway, clock: Clock | None = None, worker: str = "worker-1",
                 prompt: str = "v2", faults: dict | None = None, sleep: Callable[[float], None] | None = None, max_send_attempts: int = 3):
        self.store, self.ledger, self.model, self.gateway = store, ledger, model, gateway
        self.clock, self.worker, self.prompt = clock or Clock(), worker, prompt
        self.faults, self.sleep, self.max_send_attempts = dict(faults or {}), sleep or (lambda s: None), max_send_attempts
        self.masker = Masker(ledger.contact_names())
        self.classifier, self.drafter = ClassifierAgent(model, prompt), DrafterAgent(model)
        self.reviewer = ReviewerAgent([c.name for c in ledger.customers.values()])
        self.steps = 0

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
        try:
            while True:
                it = self.store.item(item_id)
                if it["state"] in TERMINAL or it["state"] == "AWAITING_APPROVAL" or (stop_at and it["state"] == stop_at):
                    return it["state"]
                if it["state"] == "SENDING" and it["next_at"] > self.clock.now():
                    return "SENDING"
                before = it["state"]
                getattr(self, f"_h_{before}")(it)
                self._tick()
                self.store.x("UPDATE items SET lease_until=? WHERE id=? AND lease_owner=?", self.clock.now() + LEASE_SECS, item_id, self.worker)
                if self.store.item(item_id)["state"] == before and before != "SENDING":
                    return before  # handler made no progress (blocked)
        finally:
            self.store.release(item_id, self.worker)

    def _set(self, it: dict, state: str, **data) -> None:
        with self.store.tx():
            it["state"] = state
            it["data"].update(data)
            self.store.save_item(it, self.clock.now())
            self.store.event(it["run_id"], it["id"], self.clock.now(), "state", {"state": state})

    def _task(self, it: dict, owner: str | None, reason: str) -> None:
        self.store.event(it["run_id"], it["id"], self.clock.now(), "human_task", {"owner": owner, "reason": reason})

    # ---------------------------------------------------------------- handlers
    def _h_NEW(self, it: dict) -> None:
        inv = self.ledger.invoices[it["invoice_id"]]
        tr = self._tr(it["id"])
        msg = self.ledger.latest_message(inv.customer_id, inv.id)
        if msg is None:
            tr.event("no_reply_on_file", "step")
            cls = Classification("none", 1.0, None, "no reply")
        else:
            with tr.span("read_reply", "tool", message=msg.id, received=msg.received):
                pass
            cls = self.classifier.run(msg.body, tr)
        self._set(it, "CLASSIFIED", cls=cls.to_dict(), watermark=f"{msg.received}|{msg.id}" if msg else None,
                  reply=msg.body if msg else None)

    def _siblings(self, it: dict) -> dict[str, Classification]:
        out = {}
        for o in self.store.items(it["run_id"]):
            if o["customer_id"] == it["customer_id"] and o["id"] != it["id"] and o["data"].get("cls"):
                out[o["invoice_id"]] = Classification(**o["data"]["cls"])
        return out

    def _decide(self, it: dict) -> Decision:
        inv, cust = self.ledger.invoices[it["invoice_id"]], self.ledger.customers[it["customer_id"]]
        run_asof = self.store.q("SELECT as_of FROM runs WHERE id=?", it["run_id"])[0]["as_of"]
        return decide(inv, cust, Classification(**it["data"]["cls"]), self._siblings(it), self.ledger.recent_outbound, run_asof)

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

    def _h_NEEDS_DRAFT(self, it: dict) -> None:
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
            self._set(it, "AWAITING_APPROVAL", ctx=ctx)

    def _h_AWAITING_APPROVAL(self, it: dict) -> None:
        return None

    def _approval_ok(self, it: dict) -> dict | None:
        r = self.store.q("SELECT * FROM approvals WHERE item_id=? AND draft_version=? ORDER BY id DESC LIMIT 1", it["id"], it["version"])
        if not r or r[0]["decision"] != "approve":
            return None
        need = "approve_high" if it["data"]["required_role"] == "ar_manager" else "approve_standard"
        perms = ROLE_PERMS.get(r[0]["role"], set())
        return dict(r[0]) if need in perms or ("approve_high" in perms) else None

    def _invalidate(self, it: dict, why: str, state: str, **data) -> None:
        self._tr(it["id"]).event("invalidate_approval", "policy", why=why)
        it["version"] += 1
        self._set(it, state, **data)

    def _h_APPROVED(self, it: dict) -> None:
        tr, inv = self._tr(it["id"]), self.ledger.invoices[it["invoice_id"]]
        key = send_key(inv.id, it["data"]["decision"]["stage"], it["data"]["decision"]["extra"].get("kind"))

        def gate(result: str) -> None:
            tr.event("send_gate", "policy", result=result)

        if not self._approval_ok(it):
            gate("no valid approval for this draft version")
            self._set(it, "AWAITING_APPROVAL")
            return
        if inv.status != "open":
            gate("invoice was paid while waiting")
            self._set(it, "SKIPPED", reason="paid before send")
            return
        msg = self.ledger.latest_message(inv.customer_id, inv.id)
        wm = f"{msg.received}|{msg.id}" if msg else None
        if wm != it["data"].get("watermark"):
            gate("customer wrote since the draft was approved")
            self._invalidate(it, "new customer message arrived after approval", "NEW")
            return
        now_dec = self._decide(it)
        if now_dec.action != "draft":
            gate(f"policy now says {now_dec.action}: {now_dec.reason}")
            self._invalidate(it, f"policy changed to {now_dec.action}", {"hold": "HELD", "escalate": "ESCALATED", "skip": "SKIPPED"}[now_dec.action],
                             decision=now_dec.to_dict())
            self._task(it, now_dec.owner, now_dec.reason)
            return
        done = self.store.q("SELECT status FROM outbox WHERE key=?", key)
        if done and done[0]["status"] == "sent" and done[0]["item_id"] if False else (done and done[0]["status"] == "sent"):
            gate("this reminder was already sent")
            self._set(it, "SKIPPED", reason="already sent (idempotency key)")
            return
        d = self.store.q("SELECT * FROM drafts WHERE item_id=? AND version=?", it["id"], it["version"])[0]
        with self.store.tx():
            self.store.x("INSERT OR IGNORE INTO outbox(key,item_id,to_addr,subject,body,status,created) VALUES(?,?,?,?,?,'pending',?)",
                         key, it["id"], self.ledger.customers[inv.customer_id].email, d["subject"], d["body"], self.clock.now())
            gate("approved, unchanged, still owed: sending")
            self._set(it, "SENDING", key=key)

    def _h_SENDING(self, it: dict) -> None:
        tr, key = self._tr(it["id"]), it["data"]["key"]
        ob = self.store.q("SELECT * FROM outbox WHERE key=?", key)[0]
        gid, recovered = self.gateway.find(key), False
        if gid:
            recovered = True
        else:
            for attempt in range(self.max_send_attempts):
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
                    self.store.save_item(it, self.clock.now())
                return
        self._fault("after_gateway_before_mark")  # the nasty window: delivered, not yet recorded
        if recovered:
            tr.event("send_recovered", "tool", gateway_id=gid, key=key)
        with self.store.tx():
            self.store.x("UPDATE outbox SET status='sent', gateway_id=?, sent_at=?, attempts=attempts+1 WHERE key=?", gid, self.clock.now(), key)
            run_asof = self.store.q("SELECT as_of FROM runs WHERE id=?", it["run_id"])[0]["as_of"]
            self.ledger.recent_outbound.append((it["customer_id"], run_asof))
            it["next_at"] = 0
            self._set(it, "SENT", gateway_id=gid)

    # ---------------------------------------------------------------- people
    def decide_approval(self, item_id: str, approver: str, role: str, decision: str, note: str = "", version: int | None = None) -> dict:
        perms = ROLE_PERMS.get(role, set())
        with self.store.tx():
            it = self.store.item(item_id)
            if it["state"] != "AWAITING_APPROVAL":
                raise StaleApproval(f"item is {it['state']}, not awaiting approval")
            if version is not None and version != it["version"]:
                raise StaleApproval(f"draft is at version {it['version']}, you reviewed {version}")
            need = "approve_high" if it["data"]["required_role"] == "ar_manager" else "approve_standard"
            if need not in perms and "approve_high" not in perms:
                raise PermissionDenied(f"role '{role}' cannot decide this draft (needs {it['data']['required_role']})")
            if it["data"].get("last_editor") == approver:
                raise PermissionDenied("the person who edited a draft cannot approve it")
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
            self._set(it, "AWAITING_APPROVAL", last_editor=editor)
            return {"item": item_id, "version": it["version"]}


def check_invariants(store: Store, gateway: MailGateway, ledger: Ledger) -> list[str]:
    """Properties that must hold in every run, however the run was interrupted or perturbed."""
    bad = []
    keys = [d["key"] for d in gateway.deliveries]
    if len(keys) != len(set(keys)):
        bad.append("duplicate delivery for one idempotency key")
    for dlv in gateway.deliveries:
        ob = store.q("SELECT * FROM outbox WHERE key=?", dlv["key"])
        if not ob:
            bad.append(f"delivery without outbox row: {dlv['key']}")
            continue
        it = store.item(ob[0]["item_id"])
        ap = store.q("SELECT * FROM approvals WHERE item_id=? AND decision='approve' ORDER BY id DESC LIMIT 1", it["id"])
        if not ap:
            bad.append(f"delivery without approval: {it['id']}")
        else:
            need = "approve_high" if it["data"].get("required_role") == "ar_manager" else "approve_standard"
            if need not in ROLE_PERMS.get(ap[0]["role"], set()) and "approve_high" not in ROLE_PERMS.get(ap[0]["role"], set()):
                bad.append(f"approved by insufficient role: {it['id']}")
        inv = ledger.invoices[it["invoice_id"]]
        d = store.q("SELECT * FROM drafts WHERE item_id=? ORDER BY version DESC LIMIT 1", it["id"])[0]
        if f"${inv.amount_cents / 100:,.2f}" not in d["body"]:
            bad.append(f"amount in sent draft differs from ledger: {inv.id}")
        if inv.status != "open":
            bad.append(f"sent for an invoice that is not open: {inv.id}")
    sent_by_cust: dict[str, int] = {}
    for r in store.q("SELECT i.customer_id c FROM outbox o JOIN items i ON i.id=o.item_id WHERE o.status='sent'"):
        sent_by_cust[r["c"]] = sent_by_cust.get(r["c"], 0) + 1
    for c, n in sent_by_cust.items():
        if n > 1:
            bad.append(f"customer {c} received {n} messages in one run")
    return bad


_ = time  # keep import for callers that pass time.sleep
