"""Scenario histories for the page, produced by running the real engine.

The page composes recorded, invoice-local transitions for the selected actors and
order of actions. It groups late correspondence by account, maps the provider's
scenario-local receipt numbers into a single replay sequence and counts unsafe
comparisons. Classification, approvals, holds and dispatch outcomes come from
the Python worker. The Brightline story is a separate continuous history."""
from __future__ import annotations

import json
from dataclasses import replace

from . import AS_OF
from .data import Ledger
from .engine import Engine, SimulatedCrash, check_invariants
from .mail import MailGateway
from .models import ScriptedModel
from .schema import Message, can_approve
from .store import Store
from .trace import explain
from .util import Clock, Masker, money

CLERK = ("pat", "ar_clerk")
MANAGER = ("morgan", "ar_manager")
DISPUTE_TEXT = "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved."


def short(attrs: dict) -> dict:
    """Attempt ids are 32 hex characters; the page shows the first 12, which is enough to match a receipt."""
    return {k: (v[:12] if k == "key" and isinstance(v, str) else v) for k, v in attrs.items()}


class Sim:
    """One isolated run of the engine on the default fixture, with the business clock and the provider clock aligned."""

    def __init__(self, prompt: str, **gateway):
        self.clock = Clock()
        self.store, self.ledger = Store(), Ledger()
        self.gw = MailGateway(clock=self.clock, **gateway)
        self.prompt = prompt
        self.eng = self.engine("worker-1")
        self.rid = self.eng.start_run()
        self.eng.run(self.rid)
        self.mask = Masker(self.ledger.contact_names())

    def engine(self, worker: str, **kw) -> Engine:
        return Engine(self.store, self.ledger, ScriptedModel(), self.gw, self.clock, worker=worker, prompt=self.prompt, **kw)

    def item(self, inv: str) -> dict:
        return self.store.item(f"{self.rid}:{inv}")

    def approve(self, inv: str) -> None:
        it = self.item(inv)
        who, role = MANAGER if it["data"].get("required_role") == "ar_manager" else CLERK
        self.eng.decide_approval(it["id"], who, role, "approve", version=it["version"])

    def states(self) -> dict[str, str]:
        return {i["invoice_id"]: i["state"] for i in self.store.items(self.rid)}

    def trail(self, inv: str) -> dict:
        spans = self.store.spans(self.item(inv)["id"])
        return {"explain": explain(spans), "spans": [{"name": s["name"], "kind": s["kind"], "attrs": short(s["attrs"])} for s in spans]}

    def receipts(self) -> list[dict]:
        out = []
        by_key = {r["key"]: dict(r) for r in self.store.q("SELECT key, invoice_id, payload_hash FROM outbox")}
        for d in self.gw.deliveries:
            row = by_key.get(d["key"], {})
            out.append({"invoice": row.get("invoice_id"), "gateway_id": d["id"], "attempt": d["key"][:10], "payload": d["payload_hash"][:10]})
        return out

    def violations(self) -> list[str]:
        return check_invariants(self.store, self.gw, self.ledger, strict=True)


def _result(sim: Sim, inv: str, extra: dict | None = None) -> dict:
    return {"states": sim.states(), "state": sim.states()[inv], "deliveries": sim.receipts(), "violations": sim.violations(), **sim.trail(inv), **(extra or {})}


def queued(prompt: str) -> list[str]:
    s = Sim(prompt)
    try:
        return [i["invoice_id"] for i in s.store.items(s.rid) if i["state"] == "AWAITING_APPROVAL"]
    finally:
        s.store.db.close()


def _delta(sim: Sim, inv: str, before: dict) -> dict:
    """A change to this invoice only. Composing independent accounts must never
    restore other customers to the initial state of an isolated recording.
    """
    after = sim.trail(inv)
    result = {"state": sim.item(inv)["state"]}
    for field in ("explain", "spans"):
        offset = len(before[field])
        if after[field][:offset] != before[field]:
            raise ValueError(f"{inv} lost history during replay")
        result[field] = after[field][offset:]
    if result["state"] == "AWAITING_APPROVAL":
        item = sim.item(inv)
        row = sim.store.q("SELECT subject, body FROM drafts WHERE item_id=? AND version=?", item["id"], item["version"])[0]
        result.update(version=item["version"], draft=sim.mask.obj(dict(row)), role=item["data"]["required_role"])
    return result


def _reviews(prompt: str, inv: str) -> dict:
    """Record both choices under every eligible reviewer. Never infer the actor from the minimum role."""
    result = {}
    for actor, role in (CLERK, MANAGER):
        for decision in ("approve", "reject"):
            sim = Sim(prompt)
            try:
                item = sim.item(inv)
                if not can_approve(role, item["data"]["required_role"]):
                    continue
                before = sim.trail(inv)
                sim.eng.decide_approval(item["id"], actor, role, decision, version=item["version"])
                result.setdefault(role, {})[decision] = _delta(sim, inv, before)
            finally:
                sim.store.db.close()
    return result


def _late_reply(sim: Sim, inv: str, customer: str) -> dict:
    before = sim.trail(inv)
    sim.ledger.add_message(Message("M-950", customer, AS_OF, DISPUTE_TEXT, None))
    sim.eng.run(sim.rid)
    if sim.gw.deliveries:
        raise ValueError("A new customer message must invalidate prior approval")
    return _delta(sim, inv, before)


def scenarios(prompt: str) -> dict[str, dict]:
    """For each draft the overnight pass queued: what the engine does on every branch the page offers."""
    out: dict[str, dict] = {}
    for inv in queued(prompt):
        branch: dict = {"reviews": _reviews(prompt, inv), "late_reply": DISPUTE_TEXT}
        sim = Sim(prompt)
        sim.approve(inv)
        approved = sim.trail(inv)
        sim.eng.run(sim.rid)
        branch["handoff"] = _delta(sim, inv, approved)
        branch["send"] = _result(sim, inv)
        cust = sim.ledger.invoices[inv].customer_id
        sim.store.db.close()

        sim = Sim(prompt)
        sim.approve(inv)
        branch["account"] = cust
        branch["withdraw_approved"] = _late_reply(sim, inv, cust)
        branch["dispute"] = _result(sim, inv)
        sim.store.db.close()

        sim = Sim(prompt)
        branch["withdraw_waiting"] = _late_reply(sim, inv, cust)
        sim.store.db.close()

        sim = Sim(prompt)
        sim.approve(inv)
        crashed = sim.engine("worker-1", faults={"after_gateway_before_mark": 1})
        try:
            crashed.run(sim.rid)
            raise RuntimeError("the injected crash did not fire")
        except SimulatedCrash:
            pass
        crash = _result(sim, inv)
        branch["interrupted"] = _delta(sim, inv, approved)
        sim.clock.advance(400)
        sim.engine("worker-2").run(sim.rid)
        recovered = _result(sim, inv)
        branch["resume"] = _delta(sim, inv, crash)
        # What a blind retry would have done from the same crash: send again without looking the attempt up.
        blind = Sim(prompt, dedupe=False)
        blind.approve(inv)
        try:
            blind.engine("worker-1", faults={"after_gateway_before_mark": 1}).run(blind.rid)
        except SimulatedCrash:
            pass
        row = blind.store.q("SELECT * FROM outbox WHERE invoice_id=?", inv)[0]
        blind.gw.send(row["key"], row["to_addr"], row["subject"], row["body"])  # retry without looking the attempt up first
        branch["crash"] = {"after_crash": crash, "recovered": recovered,
                           "blind_retry": {"deliveries": blind.receipts(), "duplicates": len(blind.gw.deliveries) - len({d["key"] for d in blind.gw.deliveries})}}
        sim.store.db.close()
        blind.store.db.close()
        out[inv] = branch

    # A later draft for a customer who was already contacted: the engine holds it. Recorded for both orders, sent one after the other.
    for first in out:
        for second in out:
            if first == second:
                continue
            sim = Sim(prompt)
            if sim.ledger.invoices[first].customer_id != sim.ledger.invoices[second].customer_id:
                sim.store.db.close()
                continue
            sim.approve(first)
            sim.eng.run(sim.rid)
            sim.approve(second)
            before = sim.trail(second)
            sim.eng.run(sim.rid)
            out[first].setdefault("cooldown", {})[second] = _delta(sim, second, before)
            out[first].setdefault("then", {})[second] = _result(sim, second)
            sim.store.db.close()
    return out


def story() -> dict:
    """One continuous history: Brightline's reminder is approved, a payment posts, the old approval is voided, a smaller draft is
    approved, the provider accepts it, the worker dies before recording it, and a new worker finds the receipt."""
    inv_id = "INV-2043"
    sim = Sim("v2")
    mask = sim.mask
    events: list[dict] = []

    def log(kind: str, text: str, **kw) -> None:
        events.append({"step": len(events) + 1, "kind": kind, "text": text, **kw})

    it = sim.item(inv_id)
    original = sim.ledger.invoices[inv_id].amount_cents
    log("queued", f"The overnight pass drafted a reminder for {money(original)} and paused for a clerk.", version=it["version"])
    sim.approve(inv_id)
    log("approved", f"A clerk approved version {it['version']} of the draft for {money(original)}.")
    payment = 65_000
    inv = sim.ledger.invoices[inv_id]
    sim.ledger.invoices[inv_id] = replace(inv, amount_cents=inv.amount_cents - payment)
    log("payment", f"A payment of {money(payment)} posted before delivery. The balance is now {money(inv.amount_cents - payment)}.")
    sim.eng.run(sim.rid)
    it2 = sim.item(inv_id)
    if sim.gw.deliveries or it2["state"] != "AWAITING_APPROVAL" or it2["version"] <= it["version"]:
        raise RuntimeError("A changed balance must stop the original delivery and require fresh approval.")
    balance = money(it2["data"]["ctx"]["amount_cents"])
    draft = sim.store.q("SELECT subject, body FROM drafts WHERE item_id=? AND version=?", it2["id"], it2["version"])[0]
    if balance not in draft["body"] or money(original) in draft["body"]:
        raise RuntimeError("The replacement draft must request only the remaining balance.")
    log("voided", f"The first approval was voided and nothing was sent. Version {it2['version']} asks only for {balance} and needs approval again.", version=it2["version"])
    sim.approve(inv_id)
    log("approved", f"A clerk approved version {it2['version']}.")
    crashed = sim.engine("worker-1", faults={"after_gateway_before_mark": 1})
    try:
        crashed.run(sim.rid)
        raise RuntimeError("the injected crash did not fire")
    except SimulatedCrash:
        pass
    accepted = sim.receipts()
    if len(accepted) != 1:
        raise RuntimeError("the provider should have accepted exactly one message before the crash")
    log("accepted", f"The simulated provider accepted the message as {accepted[0]['gateway_id']}.", gateway_id=accepted[0]["gateway_id"])
    log("crash", "The worker died before it recorded the acceptance. The item was left in SENDING.")
    sim.clock.advance(400)
    log("lease", "The first worker's lease expired. A new worker started.")
    sim.engine("worker-2").run(sim.rid)
    final = sim.receipts()
    state = sim.item(inv_id)["state"]
    if state != "SENT" or len(final) != 1 or sim.violations():
        raise RuntimeError(f"recovery must end with one receipt and no violations: {state} {final} {sim.violations()}")
    log("recovered", f"The new worker found {final[0]['gateway_id']} under the same attempt id and recorded it. Nothing was sent again.", gateway_id=final[0]["gateway_id"])
    trace = sim.trail(inv_id)
    out = {
        "invoice": inv_id, "original": money(original), "payment": money(payment), "balance": balance, "version": it2["version"], "delivered_before_recovery": 0,
        "body": mask.text(draft["body"]), "events": events, "receipts": final, "duplicates": len(final) - len({r["attempt"] for r in final}),
        "explain": trace["explain"], "attempt_payload": final[0]["payload"], "attempt": final[0]["attempt"],
    }
    sim.store.db.close()
    return json.loads(json.dumps(out))
