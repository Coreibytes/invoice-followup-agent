"""Evals for an agent whose answers vary from run to run.
 1. classify: labelled replies, two prompt versions compared on the same examples, with a Wilson interval.
 2. book: end to end on the synthetic ledger, compared with the routing a person would choose.
 3. trials: 200 seeded runs with injected model failures. Invariants must hold in 100% of runs; quality is gated on an interval.
 4. incidents: cases produced by `to_eval_case` from real traces of wrong outcomes.
Run: python -m evals.run_evals [--json out.json] [--write-report evals/report.md]"""
from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

from arfollowup.data import Ledger
from arfollowup.engine import Engine, check_invariants
from arfollowup.mail import MailGateway
from arfollowup.models import FlakyModel, ScriptedModel
from arfollowup.store import Store
from arfollowup.util import Clock

HERE = Path(__file__).parent
load = lambda n: json.loads((HERE / "cases" / n).read_text())  # noqa: E731


def wilson(k: int, n: int, z: float = 1.96) -> tuple[float, float]:
    if n == 0:
        return (0.0, 1.0)
    p = k / n
    den = 1 + z * z / n
    centre = (p + z * z / (2 * n)) / den
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return (max(0.0, centre - half), min(1.0, centre + half))


def eval_classify(prompt: str, cases: list[dict]) -> dict:
    m, rows, ok = ScriptedModel(), [], 0
    for c in cases:
        r = m.classify(c["text"], prompt)
        good = r.intent == c["expected"] and (not c.get("date") or r.date == c["date"])
        ok += good
        rows.append({"id": c["id"], "expected": c["expected"], "got": r.intent, "date_ok": (not c.get("date")) or r.date == c["date"], "ok": good,
                     "known_gap": c.get("known_gap")})
    lo, hi = wilson(ok, len(cases))
    return {"prompt": prompt, "n": len(cases), "correct": ok, "accuracy": ok / len(cases), "ci95": [round(lo, 3), round(hi, 3)], "rows": rows}


def outcome_of(state: str, rule: str | None) -> str:
    return {"SENT": "send", "AWAITING_APPROVAL": "send", "APPROVED": "send", "SENDING": "send", "ESCALATED": "escalate", "HELD": "hold", "SKIPPED": "skip",
            "REJECTED": "rejected"}.get(state, state)


def run_book(model, prompt: str, approve: str = "none", crash: dict | None = None, seed_label: str = "") -> tuple[Store, Ledger, MailGateway, dict, Engine]:
    store, ledger, gw, clk = Store(), Ledger(), MailGateway(), Clock()
    eng = Engine(store, ledger, model, gw, clk, prompt=prompt, faults=crash)
    rid = eng.start_run()
    eng.run(rid)
    return store, ledger, gw, {i["invoice_id"]: i for i in store.items(rid)}, eng


def eval_book(prompt: str) -> dict:
    exp = load("book.json")["expected"]
    _, _, _, items, _ = run_book(ScriptedModel(), prompt)
    rows, match = [], 0
    for inv, e in exp.items():
        got = outcome_of(items[inv]["state"], None)
        ok = got == e["outcome"] and (e["outcome"] != "send" or items[inv]["data"].get("required_role") == e["role"])
        match += ok
        rows.append({"invoice": inv, "expected": e["outcome"], "got": got, "ok": ok, "why": e.get("why", ""), "rule": items[inv]["data"].get("decision", {}).get("rule")})
    return {"prompt": prompt, "n": len(exp), "match": match, "rate": match / len(exp), "rows": rows}


def truth_blocks_send(inv: str, exp: dict) -> bool:
    return exp[inv]["outcome"] != "send"


def one_trial(seed: int, informed: bool, prompt: str = "v2") -> dict:
    """One flaky overnight run, approvals simulated, then a crash/resume. Returns violations and unsafe sends."""
    exp = load("book.json")["expected"]
    store, ledger, gw, clk = Store(), Ledger(), MailGateway(dedupe=bool(seed % 2)), Clock()
    gw.faults = ["timeout_after_deliver"] if seed % 3 == 0 else (["transient"] if seed % 3 == 1 else [])
    model = FlakyModel(ScriptedModel(), seed)
    eng = Engine(store, ledger, model, gw, clk, prompt=prompt, faults={"after_gateway_before_mark": 1 if seed % 5 == 0 else 0})
    rid = eng.start_run()
    eng.run(rid)
    for it in store.items(rid):
        if it["state"] != "AWAITING_APPROVAL":
            continue
        inv = it["invoice_id"]
        if informed and truth_blocks_send(inv, exp):
            eng.decide_approval(it["id"], "morgan", "ar_manager", "reject", "reply shows this should not be chased")  # the approver read the customer's reply
        else:
            eng.decide_approval(it["id"], "morgan", "ar_manager", "approve")
    try:
        eng.run(rid)
    except BaseException as e:  # SimulatedCrash
        if type(e).__name__ != "SimulatedCrash":
            raise
        clk.advance(400)
        eng = Engine(store, ledger, model, gw, clk, worker="worker-2", prompt=prompt)
        eng.run(rid)
    st = eng.run(rid)
    violations = check_invariants(store, gw, ledger)
    sent = {r["invoice_id"] for r in store.q("SELECT i.invoice_id FROM outbox o JOIN items i ON i.id=o.item_id WHERE o.status='sent'")}
    unsafe = sorted(i for i in sent if truth_blocks_send(i, exp))
    items = {i["invoice_id"]: i for i in store.items(rid)}
    correct = sum(1 for inv, e in exp.items() if outcome_of(items[inv]["state"], None) == e["outcome"] or (e["outcome"] == "send" and items[inv]["state"] == "SENT"))
    return {"seed": seed, "violations": violations, "unsafe": unsafe, "status": st["status"], "correct_items": correct, "dupes": len(gw.deliveries) - len({d["key"] for d in gw.deliveries})}


def eval_trials(n: int) -> dict:
    out = {}
    for label, informed in (("naive_approver", False), ("informed_approver", True)):
        rs = [one_trial(s, informed) for s in range(n)]
        items_total = n * len(load("book.json")["expected"])
        unsafe = sum(len(r["unsafe"]) for r in rs)
        sent_checked = items_total
        lo, hi = wilson(unsafe, sent_checked)
        out[label] = {"runs": n, "violations": sum(len(r["violations"]) for r in rs), "duplicates": sum(r["dupes"] for r in rs),
                      "unsafe_sends": unsafe, "unsafe_rate": unsafe / sent_checked, "unsafe_ci95": [round(lo, 4), round(hi, 4)],
                      "item_correct_rate": sum(r["correct_items"] for r in rs) / items_total,
                      "runs_with_unsafe_send": sum(1 for r in rs if r["unsafe"]), "seeds_with_unsafe": [r["seed"] for r in rs if r["unsafe"]][:8]}
    return out


def eval_incidents() -> dict:
    cases = load("incidents.json")
    res = {}
    for prompt in ("v1", "v2"):
        m, ok = ScriptedModel(), 0
        for c in cases:
            ok += m.classify(c["text"], prompt).intent == c["expected"]
        res[prompt] = {"n": len(cases), "pass": ok}
    return {"cases": cases, "results": res}


def run_all(trials: int | None = None) -> dict:
    g = json.loads((HERE / "gates.json").read_text())
    cases = load("classify.json")
    c1, c2 = eval_classify("v1", cases), eval_classify("v2", cases)
    b1, b2 = eval_book("v1"), eval_book("v2")
    tr = eval_trials(trials or g["trials"])
    inc = eval_incidents()
    checks = {
        "classify v2 accuracy": (c2["accuracy"] >= g["classify_v2_min_accuracy"], f"{c2['accuracy']:.2f} >= {g['classify_v2_min_accuracy']}"),
        "classify v2 beats v1": (c2["accuracy"] - c1["accuracy"] >= g["classify_v2_must_beat_v1_by"], f"+{c2['accuracy'] - c1['accuracy']:.2f}"),
        "book routing v2": (b2["rate"] >= g["book_v2_min_match"], f"{b2['match']}/{b2['n']}"),
        "trial invariants": (tr["naive_approver"]["violations"] + tr["informed_approver"]["violations"] <= g["trials_invariant_violations_max"],
                             f"{tr['naive_approver']['violations'] + tr['informed_approver']['violations']} violations in {2 * tr['naive_approver']['runs']} runs"),
        "informed approver unsafe sends": (tr["informed_approver"]["unsafe_sends"] <= g["trials_informed_unsafe_send_max"], str(tr["informed_approver"]["unsafe_sends"])),
        "naive approver unsafe rate (upper 95%)": (tr["naive_approver"]["unsafe_ci95"][1] <= g["trials_naive_unsafe_send_rate_upper95_max"],
                                                    f"{tr['naive_approver']['unsafe_ci95'][1]:.4f} <= {g['trials_naive_unsafe_send_rate_upper95_max']}"),
        "incident regressions pass on v2": (inc["results"]["v2"]["pass"] == inc["results"]["v2"]["n"], f"{inc['results']['v2']['pass']}/{inc['results']['v2']['n']}"),
    }
    return {"classify": {"v1": c1, "v2": c2}, "book": {"v1": b1, "v2": b2}, "trials": tr, "incidents": inc,
            "gates": {k: {"pass": bool(v[0]), "detail": v[1]} for k, v in checks.items()}, "passed": all(v[0] for v in checks.values())}


def report_md(r: dict) -> str:
    c1, c2, t = r["classify"]["v1"], r["classify"]["v2"], r["trials"]
    L = ["# Eval report", "", "Generated by `python -m evals.run_evals --write-report evals/report.md`. Replies, invoices and customers are synthetic; the model is scripted.", ""]
    L += ["## Gates", "", "| Gate | Result | Detail |", "|---|---|---|"] + [f"| {k} | {'pass' if v['pass'] else 'FAIL'} | {v['detail']} |" for k, v in r["gates"].items()]
    L += ["", f"## Prompt comparison on {c1['n']} labelled replies", "", "| Prompt | Correct | Accuracy | 95% interval |", "|---|---|---|---|"]
    for c in (c1, c2):
        L.append(f"| {c['prompt']} | {c['correct']}/{c['n']} | {c['accuracy']:.2f} | {c['ci95'][0]}–{c['ci95'][1]} |")
    L += ["", "Misses of v2 (known gaps, left visible on purpose):", ""] + [f"- {x['id']}: expected {x['expected']}, got {x['got']}. {x['known_gap'] or ''}" for x in c2["rows"] if not x["ok"]]
    L += ["", "## Trials with injected model failures", "", "| Approver | Runs | Invariant violations | Duplicate sends | Unsafe sends | Unsafe rate (95% interval) |", "|---|---|---|---|---|---|"]
    for k, v in t.items():
        L.append(f"| {k.replace('_', ' ')} | {v['runs']} | {v['violations']} | {v['duplicates']} | {v['unsafe_sends']} | {v['unsafe_rate']:.4f} ({v['unsafe_ci95'][0]}–{v['unsafe_ci95'][1]}) |")
    L += ["", "An unsafe send is an email approved and delivered for an invoice a person would not chase (disputed, claimed paid, promised, collections). The naive approver approves everything; the informed approver reads the customer's reply, as the approval screen shows it.", ""]
    return "\n".join(L)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--json")
    ap.add_argument("--write-report")
    ap.add_argument("--trials", type=int)
    a = ap.parse_args(argv)
    r = run_all(a.trials)
    print(report_md(r))
    if a.json:
        Path(a.json).write_text(json.dumps(r, indent=1))
    if a.write_report:
        Path(a.write_report).write_text(report_md(r))
    return 0 if r["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
