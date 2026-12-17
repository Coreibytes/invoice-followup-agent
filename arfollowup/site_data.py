"""Builds site/data.js from real runs of the engine, so the page shows what the code does.
`make site` regenerates it; CI fails if the committed file differs."""
from __future__ import annotations

import json
from pathlib import Path

from evals import run_evals
from scripts import incident_drill

from . import AS_OF
from .data import Ledger
from .engine import Engine, send_key
from .mail import MailGateway
from .models import ScriptedModel
from .store import Store
from .trace import explain
from .util import Masker, money

OUT = Path(__file__).resolve().parents[1] / "site" / "data.js"


def snapshot(prompt: str) -> dict:
    store, ledger, gw = Store(), Ledger(), MailGateway()
    eng = Engine(store, ledger, ScriptedModel(), gw, prompt=prompt)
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
            "hold_until": dec.get("hold_until"), "stage": dec.get("stage"), "role": it["data"].get("required_role"), "key": send_key(inv.id, dec["stage"], dec["extra"].get("kind")) if dec.get("action") == "draft" else None,
            "reply": mk.text(it["data"]["reply"]) if it["data"].get("reply") else None, "cls": it["data"].get("cls"),
            "draft": {"subject": mk.text(d[0]["subject"]), "body": mk.text(d[0]["body"])} if d else None,
            "explain": explain(spans),
            "spans": [{"name": s["name"], "kind": s["kind"], "attrs": s["attrs"]} for s in spans],
        })
    return {"prompt": prompt, "items": items}


def build() -> dict:
    ev = run_evals.run_all(trials=200)
    slim_rows = lambda rows: [{k: r[k] for k in r if k != "date_ok"} for r in rows]  # noqa: E731
    snapshot_v2 = snapshot("v2")
    return {
        "as_of": AS_OF,
        "facts": {"kill_steps": json.loads((Path(__file__).resolve().parents[1] / "evals" / "gates.json").read_text())["kill_steps"],
                  "n_invoices": len(snapshot_v2["items"]), "n_drafts": sum(1 for i in snapshot_v2["items"] if i["state"] == "AWAITING_APPROVAL"),
                  "n_replies": sum(1 for i in snapshot_v2["items"] if i["reply"]), "classify_n": ev["classify"]["v2"]["n"], "trials": ev["trials"]["naive_approver"]["runs"],
                  "n_gates": len(ev["gates"]), "naive_unsafe_pct": round(100 * ev["trials"]["naive_approver"]["unsafe_rate"], 1)},
        "v2": snapshot_v2, "v1": snapshot("v1"),
        "evals": {
            "gates": ev["gates"], "passed": ev["passed"],
            "classify": {k: {"n": v["n"], "correct": v["correct"], "accuracy": round(v["accuracy"], 3), "ci95": v["ci95"], "rows": slim_rows(v["rows"])}
                         for k, v in ev["classify"].items()},
            "classify_text": {c["id"]: c["text"] for c in run_evals.load("classify.json")},
            "book": {k: {"match": v["match"], "n": v["n"], "rows": v["rows"]} for k, v in ev["book"].items()},
            "trials": ev["trials"], "incidents": ev["incidents"],
        },
        "incident_cases": incident_drill.build(),
    }


def main() -> None:
    OUT.write_text("window.DEMO=" + json.dumps(build(), indent=1, sort_keys=True) + ";\n")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
