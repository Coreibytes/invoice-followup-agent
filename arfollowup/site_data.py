"""Builds site/data.js from real runs of the engine, so the page shows what the code does.
`make site` regenerates it; CI fails if the committed file differs."""
from __future__ import annotations

import json
from pathlib import Path

from evals import run_evals
from scripts import incident_drill

from . import AS_OF, __version__
from .data import Ledger
from .engine import Engine, attempt_key
from .mail import MailGateway
from .models import ScriptedModel
from .policy import POLICY_VERSION
from .store import Store
from .story import scenarios, short, story
from .trace import explain
from .util import Clock, Masker, money

OUT = Path(__file__).resolve().parents[1] / "site" / "data.js"


def snapshot(prompt: str) -> dict:
    clk = Clock()
    store, ledger, gw = Store(), Ledger(), MailGateway(clock=clk)
    eng = Engine(store, ledger, ScriptedModel(), gw, clk, prompt=prompt)
    rid = eng.start_run()
    eng.run(rid)
    mk = Masker(ledger.contact_names())
    items = []
    for it in store.items(rid):
        inv, cust = ledger.invoices[it["invoice_id"]], ledger.customers[it["customer_id"]]
        d = store.q("SELECT * FROM drafts WHERE item_id=? ORDER BY version DESC LIMIT 1", it["id"])
        dec = it["data"].get("decision", {})
        spans = store.spans(it["id"])
        items.append({
            "invoice": inv.id, "customer": cust.name, "tier": cust.tier, "amount": money(inv.amount_cents), "amount_cents": inv.amount_cents, "due": inv.due,
            "status": inv.status, "state": it["state"], "rule": dec.get("rule"), "reason": dec.get("reason"), "action": dec.get("action"),
            "hold_until": dec.get("hold_until"), "stage": dec.get("stage"), "role": it["data"].get("required_role"), "key": attempt_key(inv.id, dec["stage"], dec["extra"].get("kind"), cust.email, d[0]["subject"], d[0]["body"])[:12] if d and it["state"] == "AWAITING_APPROVAL" else None,
            "owner": dec.get("owner"), "source": dec.get("extra", {}).get("source"), "scope": dec.get("extra", {}).get("scope"), "release": dec.get("extra", {}).get("release"),
            "reply": mk.text(it["data"]["reply"]) if it["data"].get("reply") else None, "cls": it["data"].get("cls"),
            "draft": {"subject": mk.text(d[0]["subject"]), "body": mk.text(d[0]["body"])} if d else None,
            "explain": explain(spans),
            "spans": [{"name": s["name"], "kind": s["kind"], "attrs": short(s["attrs"])} for s in spans],
        })
    store.db.close()
    return {"prompt": prompt, "items": items, "scenarios": scenarios(prompt)}


def book_totals(snap: dict, early_deliveries: int) -> dict:
    """The overnight outcome in money, computed once here so the page can show and cross-check it."""
    groups = {"AWAITING_APPROVAL": "drafts", "HELD": "holds", "ESCALATED": "escalations", "SKIPPED": "skipped"}
    out = {v: {"count": 0, "cents": 0} for v in groups.values()}
    for i in snap["items"]:
        g = out[groups[i["state"]]]
        g["count"] += 1
        g["cents"] += i["amount_cents"]
    out["overdue"] = {"count": sum(v["count"] for k, v in out.items() if k != "skipped"), "cents": sum(v["cents"] for k, v in out.items() if k != "skipped")}
    out["sent_before_approval"] = early_deliveries  # measured by the baseline run, before any approval
    for v in out.values():
        if isinstance(v, dict):
            whole, remainder = divmod(abs(v["cents"]), 100)
            sign = "-" if v["cents"] < 0 else ""
            v["money"] = f"{sign}${whole:,}" + (f".{remainder:02d}" if remainder else "")
    return out


def build() -> dict:
    ev = run_evals.run_all()
    if not ev["passed"]:
        raise RuntimeError("Cannot publish a replay with failing evaluation gates")
    snapshot_v2 = snapshot("v2")
    narrative = story()
    totals = book_totals(snapshot_v2, ev["baseline"]["early"])
    return {
        "as_of": AS_OF,
        "version": {"app": __version__, "policy": POLICY_VERSION, "fixture_date": AS_OF, "invoices": len(snapshot_v2["items"])},
        "facts": {"kill_steps": ev["baseline"]["steps"],
                  "n_invoices": len(snapshot_v2["items"]), "n_drafts": sum(1 for i in snapshot_v2["items"] if i["state"] == "AWAITING_APPROVAL"),
                  "n_replies": sum(1 for i in snapshot_v2["items"] if i["reply"]), "classify_n": ev["classify"]["v2"]["n"], "trials": ev["trials"]["naive_approver"]["runs"],
                  "n_gates": len(ev["gates"]), "naive_unsafe_pct": round(100 * ev["trials"]["naive_approver"]["unsafe_rate"], 1), "totals": totals},
        "v2": snapshot_v2, "v1": snapshot("v1"),
        "evals": {
            "gates": ev["gates"], "passed": ev["passed"],
            "classify": {k: {"n": v["n"], "correct": v["correct"], "accuracy": round(v["accuracy"], 3), "ci95": v["ci95"], "rows": v["rows"]}
                         for k, v in ev["classify"].items()},
            "classify_text": {c["id"]: c["text"] for c in run_evals.load("classify.json")},
            "book": {k: {"match": v["match"], "n": v["n"], "rows": v["rows"]} for k, v in ev["book"].items()},
            "trials": ev["trials"], "incidents": ev["incidents"],
        },
        "incident_cases": incident_drill.build(),
        "story": narrative,
        "partial_payment": {"invoice": narrative["invoice"], "original": narrative["original"], "payment": narrative["payment"], "balance": narrative["balance"],
                            "version": narrative["version"], "delivered": narrative["delivered_before_recovery"], "body": narrative["body"]},
    }


def main() -> None:
    OUT.write_text("window.DEMO=" + json.dumps(build(), indent=1, sort_keys=True) + ";\n")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
