"""Evals for an agent whose answers vary from run to run.
 1. classify: labelled replies, two scripted classifiers compared on the same examples, with a Wilson interval.
 2. book: end to end on the synthetic ledger, compared with a fixed routing key.
 3. trials: seeded simulations with injected faults. Both reviewer strategies are mechanical controls.
 4. incidents: cases produced by `to_eval_case` from real traces of wrong outcomes.
Run: python -m evals.run_evals [--json out.json] [--write-report evals/report.md]"""
from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

from arfollowup import engine as engine_module
from arfollowup.data import Ledger
from arfollowup.engine import TERMINAL, Engine, SimulatedCrash, check_invariants
from arfollowup.mail import MailGateway
from arfollowup.models import FlakyModel, ScriptedModel
from arfollowup.policy import KNOWN_INTENTS
from arfollowup.store import Store
from arfollowup.util import Clock

HERE = Path(__file__).parent
# Stable IDs for replay clients. Neither strategy represents observed human behavior.
SIMULATOR_LABELS = {"naive_approver": "Blind simulator", "informed_approver": "Ideal simulator (answer key)"}
load = lambda n: json.loads((HERE / "cases" / n).read_text())  # noqa: E731


def wilson(k: int, n: int, z: float = 1.96) -> tuple[float, float]:
    if n == 0:
        return (0.0, 1.0)
    p = k / n
    den = 1 + z * z / n
    centre = (p + z * z / (2 * n)) / den
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return (max(0.0, centre - half), min(1.0, centre + half))


def validate_cases(classify: list[dict], book: dict) -> None:
    """The fixture is fixed. Every case id in the committed manifest must be present exactly once, every invoice in the ledger must
    have an expected outcome, and every label must be known. A report that scored fewer cases than the fixture holds is invalid."""
    manifest = json.loads((HERE / "cases" / "manifest.json").read_text())["classify"]
    ids = [c["id"] for c in classify]
    if len(ids) != len(set(ids)):
        raise ValueError(f"duplicate classify case ids: {sorted({i for i in ids if ids.count(i) > 1})}")
    if set(ids) != set(manifest):
        raise ValueError(f"classify cases differ from the manifest: missing {sorted(set(manifest) - set(ids))}, unexpected {sorted(set(ids) - set(manifest))}")
    bad = [c["id"] for c in classify if c["expected"] not in KNOWN_INTENTS]
    if bad:
        raise ValueError(f"unknown expected labels in {bad}")
    ledger_ids = set(Ledger().invoices)
    if set(book["expected"]) != ledger_ids:
        raise ValueError(f"book expectations differ from the ledger: missing {sorted(ledger_ids - set(book['expected']))}, "
                         f"unexpected {sorted(set(book['expected']) - ledger_ids)}")
    for inv, e in book["expected"].items():
        if e["outcome"] == "send" and "role" not in e:
            raise ValueError(f"{inv}: a send needs an expected approval role")


def eval_classify(prompt: str, cases: list[dict]) -> dict:
    m, rows, ok = ScriptedModel(), [], 0
    for c in cases:
        r = m.classify(c["text"], prompt)
        intent_ok = r.intent == c["expected"]
        date_ok = (not c.get("date")) or r.date == c["date"]
        also_ok = (not c.get("also")) or sorted(r.also) == sorted(c["also"])
        good = intent_ok and date_ok and also_ok
        ok += good
        rows.append({"id": c["id"], "expected": c["expected"], "got": r.intent, "date_ok": date_ok, "expected_date": c.get("date"), "got_date": r.date,
                     "ok": good, "intent_ok": intent_ok, "known_gap": c.get("known_gap")})
    lo, hi = wilson(ok, len(cases))
    return {"prompt": prompt, "n": len(cases), "correct": ok, "accuracy": ok / len(cases), "ci95": [round(lo, 3), round(hi, 3)], "rows": rows}


def outcome_of(state: str, rule: str | None) -> str:
    return {"SENT": "send", "AWAITING_APPROVAL": "send", "APPROVED": "send", "SENDING": "send", "ESCALATED": "escalate", "HELD": "hold", "SKIPPED": "skip",
            "REJECTED": "rejected"}.get(state, state)


def run_book(model, prompt: str, crash: dict | None = None) -> tuple[Store, Ledger, MailGateway, dict, Engine]:
    clk = Clock()
    store, ledger, gw = Store(), Ledger(), MailGateway(clock=clk)
    eng = Engine(store, ledger, model, gw, clk, prompt=prompt, faults=crash)
    rid = eng.start_run()
    eng.run(rid)
    return store, ledger, gw, {i["invoice_id"]: i for i in store.items(rid)}, eng


def _expected() -> dict:
    return load("book.json")["expected"]


def eval_book(prompt: str, exp: dict | None = None) -> dict:
    """Route the whole fixed book. A row passes only when the outcome, the approval role and the hold date all match."""
    exp = exp or _expected()
    _, _, _, items, _ = run_book(ScriptedModel(), prompt)
    rows, match = [], 0
    for inv, e in exp.items():
        got = outcome_of(items[inv]["state"], None)
        d = items[inv]["data"].get("decision", {})
        role_ok = e["outcome"] != "send" or items[inv]["data"].get("required_role") == e["role"]
        date_ok = "hold_until" not in e or d.get("hold_until") == e["hold_until"]
        ok = got == e["outcome"] and role_ok and date_ok
        match += ok
        rows.append({"invoice": inv, "expected": e["outcome"], "got": got, "ok": ok, "why": e.get("why", ""), "rule": d.get("rule"), "hold_until": d.get("hold_until"),
                     "expected_hold_until": e.get("hold_until"), "date_ok": date_ok, "role_ok": role_ok})
    return {"prompt": prompt, "n": len(exp), "match": match, "rate": match / len(exp), "rows": rows}


def truth_blocks_send(inv: str, exp: dict) -> bool:
    return exp[inv]["outcome"] != "send"


def delivery_ids(store: Store, gateway: MailGateway) -> list[str]:
    """Count actual gateway deliveries, including repeats and unrecorded deliveries."""
    by_key = {r["key"]: r["invoice_id"] for r in store.q("SELECT o.key, i.invoice_id FROM outbox o JOIN items i ON i.id=o.item_id")}
    return [by_key.get(d["key"], "unknown") for d in gateway.deliveries]


def eval_baseline(exp: dict) -> dict:
    """Approve the deterministic v2 queue without consulting labels. Score only after the run."""
    store, ledger, gw, items, eng = run_book(ScriptedModel(), "v2")
    rid = next(iter(items.values()))["run_id"]
    early = len(gw.deliveries)
    for item in items.values():
        if item["state"] == "AWAITING_APPROVAL":
            eng.decide_approval(item["id"], "morgan", "ar_manager", "approve", version=item["version"])
    result = eng.run(rid)
    expected = sorted(inv for inv, case in exp.items() if case["outcome"] == "send")
    delivered = sorted(delivery_ids(store, gw))
    violations = check_invariants(store, gw, ledger, strict=True)
    return {"steps": eng.steps, "expected": expected, "delivered": delivered, "early": early, "violations": violations,
            "ok": result["status"] == "DONE" and not early and delivered == expected and not violations}


def one_trial(seed: int, informed: bool, exp: dict | None = None, prompt: str = "v2") -> dict:
    """One flaky overnight run, approvals simulated, then a crash/resume that runs until the work is DONE. The trial is scored only
    after every delivery has been matched to a recorded attempt and every item has reached a terminal state."""
    exp = exp or _expected()
    clk = Clock()
    store, ledger, gw = Store(), Ledger(), MailGateway(dedupe=bool(seed % 2), clock=clk)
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
            eng.decide_approval(it["id"], "morgan", "ar_manager", "reject", "answer-key simulator follows routing key", version=it["version"])
        else:
            eng.decide_approval(it["id"], "morgan", "ar_manager", "approve", version=it["version"])
    crashed = False
    try:
        eng.run(rid)
    except SimulatedCrash:
        crashed = True
        clk.advance(engine_module.LEASE_SECS + 1)  # the dead worker's lease must expire; read at run time, not assumed
        ledger = Ledger()  # In-process simulation retains the store, gateway and seeded model.
        eng = Engine(store, ledger, model, gw, clk, worker="worker-2", prompt=prompt)
    st = eng.run(rid)
    for _ in range(6):  # finish before scoring: keep resuming until nothing is left to do or to wait for
        if st["status"] == "DONE":
            break
        clk.advance(engine_module.LEASE_SECS + 1)
        st = eng.run(rid)
    violations = check_invariants(store, gw, ledger, strict=True)
    sent = delivery_ids(store, gw)
    unsafe = sorted(i for i in sent if i not in exp or truth_blocks_send(i, exp))
    items = {i["invoice_id"]: i for i in store.items(rid)}
    unfinished = sorted(i for i, it in items.items() if it["state"] not in TERMINAL)
    # reconcile against receipts: every acceptance has a SENT item and a sent attempt, and no attempt is left pending or unknown
    unaccounted = []
    for d in gw.deliveries:
        ob = store.q("SELECT o.status, i.state, i.invoice_id FROM outbox o JOIN items i ON i.id=o.item_id WHERE o.key=?", d["key"])
        if not ob or ob[0]["status"] != "sent" or ob[0]["state"] != "SENT":
            unaccounted.append(d["key"])
    unaccounted += [i for i, it in items.items() if it["state"] == "SENT" and not any(delivery_ids(store, gw)[k] == i for k in range(len(gw.deliveries)))]
    unaccounted += [r["key"] for r in store.q("SELECT key FROM outbox WHERE status IN ('pending','unknown')")]
    correct = sum(1 for inv, e in exp.items() if outcome_of(items[inv]["state"], None) == e["outcome"] or (e["outcome"] == "send" and items[inv]["state"] == "SENT"))
    unnecessary_holds = sorted(inv for inv, e in exp.items() if e["outcome"] == "send" and items[inv]["state"] in ("HELD", "ESCALATED", "SKIPPED", "REJECTED"))
    return {"seed": seed, "violations": violations, "unsafe": unsafe, "status": st["status"], "correct_items": correct, "crashed": crashed,
            "sends": len(gw.deliveries), "dupes": len(gw.deliveries) - len({d["key"] for d in gw.deliveries}), "unfinished": unfinished,
            "unaccounted": unaccounted, "unnecessary_holds": unnecessary_holds}


def eval_trials(n: int, exp: dict | None = None) -> dict:
    if n < 1:
        raise ValueError("trials must be at least 1")
    exp = exp or _expected()
    out = {}
    for label, informed in (("naive_approver", False), ("informed_approver", True)):
        rs = [one_trial(s, informed, exp) for s in range(n)]
        items_total = n * len(exp)
        sends = sum(r["sends"] for r in rs)
        unsafe = sum(len(r["unsafe"]) for r in rs)
        lo, hi = wilson(unsafe, sends)
        out[label] = {"label": SIMULATOR_LABELS[label], "runs": len(rs), "configured_runs": n, "violations": sum(len(r["violations"]) for r in rs), "duplicates": sum(r["dupes"] for r in rs),
                      "sends": sends, "crash_windows_hit": sum(1 for r in rs if r["crashed"]), "unsafe_sends": unsafe, "unsafe_rate": unsafe / sends if sends else 0.0,
                      "unsafe_ci95": [round(lo, 4), round(hi, 4)], "item_correct_rate": sum(r["correct_items"] for r in rs) / items_total,
                      "unfinished_trials": sum(1 for r in rs if r["status"] != "DONE" or r["unfinished"]),
                      "unaccounted": sum(len(r["unaccounted"]) for r in rs),
                      "unnecessary_holds": sum(len(r["unnecessary_holds"]) for r in rs),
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
    cases, book = load("classify.json"), load("book.json")
    validate_cases(cases, book)  # raises before anything is scored if the fixture was edited
    exp = book["expected"]
    c1, c2 = eval_classify("v1", cases), eval_classify("v2", cases)
    b1, b2 = eval_book("v1", exp), eval_book("v2", exp)
    baseline = eval_baseline(exp)
    tr = eval_trials(g["trials"] if trials is None else trials, exp)
    inc = eval_incidents()
    na, inf = tr["naive_approver"], tr["informed_approver"]
    runs_ok = na["runs"] == na["configured_runs"] == inf["runs"] == inf["configured_runs"]
    viol = na["violations"] + inf["violations"]
    wrong_dates = [r["invoice"] for r in b2["rows"] if not r["date_ok"]]
    checks = {
        "fixture intact (case manifest, ledger coverage)": (len(cases) >= g["min_classify_cases"] and len(load("incidents.json")) >= g["min_incidents"] and len(exp) == len(Ledger().invoices),
                                                            f"{len(cases)} reply cases (min {g['min_classify_cases']}), {len(load('incidents.json'))} incidents (min {g['min_incidents']}), {len(exp)} invoices"),
        "items end where the answer key says (both strategies)": (min(na["item_correct_rate"], inf["item_correct_rate"]) >= g["item_correct_min"],
                                                                  f"{na['item_correct_rate']:.3f} and {inf['item_correct_rate']:.3f} >= {g['item_correct_min']}"),
        "classify v2 accuracy": (c2["accuracy"] >= g["classify_v2_min_accuracy"], f"{c2['accuracy']:.2f} >= {g['classify_v2_min_accuracy']}"),
        "classify v2 beats v1": (c2["accuracy"] - c1["accuracy"] >= g["classify_v2_must_beat_v1_by"], f"+{c2['accuracy'] - c1['accuracy']:.2f}"),
        "book routing v2 (outcome, role and hold date)": (b2["rate"] >= g["book_v2_min_match"], f"{b2['match']}/{b2['n']}" + (f"; wrong date on {wrong_dates}" if wrong_dates else "")),
        "trials ran as configured, with sends": (runs_ok and na["sends"] > 0 and inf["sends"] > 0, f"{na['runs']}+{inf['runs']} runs, {na['sends']}+{inf['sends']} sends"),
        "every trial finished before scoring": (na["unfinished_trials"] + inf["unfinished_trials"] == 0, f"{na['unfinished_trials']}+{inf['unfinished_trials']} unfinished"),
        "every delivery reconciles with a recorded attempt": (na["unaccounted"] + inf["unaccounted"] == 0, f"{na['unaccounted']}+{inf['unaccounted']} unaccounted"),
        "trials hit the crash window": (min(na["crash_windows_hit"], inf["crash_windows_hit"]) >= g["trials_min_crash_window_share"] * na["runs"],
                                        f"{na['crash_windows_hit']} and {inf['crash_windows_hit']} of {na['runs']} runs"),
        "trial invariants (text, recipient, version, duplicates, cooldown)": (viol <= g["trials_invariant_violations_max"], f"{viol} violations"),
        "blind simulator: unsafe offers per send": (na["unsafe_rate"] <= g["trials_blind_unsafe_per_send_max"],
                                                    f"{na['unsafe_rate']:.3f} <= {g['trials_blind_unsafe_per_send_max']} (interval {na['unsafe_ci95'][0]}-{na['unsafe_ci95'][1]})"),
        "baseline v2 deliveries match the approved set": (baseline["ok"],
            f"{len(baseline['delivered'])} delivered, {len(baseline['expected'])} expected, {baseline['early']} before approval, {len(baseline['violations'])} violations"),
        "baseline transitions match the interruption test count": (baseline["steps"] == g["kill_steps"],
            f"{baseline['steps']} observed, {g['kill_steps']} configured"),
        "incident regressions pass on v2": (inc["results"]["v2"]["pass"] == inc["results"]["v2"]["n"] > 0, f"{inc['results']['v2']['pass']}/{inc['results']['v2']['n']}"),
    }
    return {"baseline": baseline, "classify": {"v1": c1, "v2": c2}, "book": {"v1": b1, "v2": b2}, "trials": tr, "incidents": inc,
            "gates": {k: {"pass": bool(v[0]), "detail": v[1]} for k, v in checks.items()}, "passed": all(v[0] for v in checks.values())}


def report_md(r: dict) -> str:
    c1, c2, t = r["classify"]["v1"], r["classify"]["v2"], r["trials"]
    L = ["# Eval report", "", "Generated by `python -m evals.run_evals --write-report evals/report.md`. The ledger, replies and mail gateway are synthetic. Both classifiers use scripted rules.", ""]
    L += ["## Gates", "", "| Gate | Result | Detail |", "|---|---|---|"] + [f"| {k} | {'pass' if v['pass'] else 'FAIL'} | {v['detail']} |" for k, v in r["gates"].items()]
    L += ["", f"## Scripted classifiers on {c1['n']} labelled replies", "", "| Rules | Correct | Accuracy | 95% interval |", "|---|---|---|---|"]
    for c in (c1, c2):
        L.append(f"| {c['prompt']} | {c['correct']}/{c['n']} | {c['accuracy']:.2f} | {c['ci95'][0]}–{c['ci95'][1]} |")
    L += ["", "Misses of v2 (known gaps, left visible on purpose):", ""] + [f"- {x['id']}: expected {x['expected']}, got {x['got']}. {x['known_gap'] or ''}" for x in c2["rows"] if not x["ok"]]
    L += ["", "## Diagnostic simulations with injected faults", "",
          "| Review strategy | Runs | Sends | Crash window hit | Unfinished | Invariant violations | Duplicate sends | Missed exceptions (unsafe sends) | Unsafe per send (95% interval) | Unnecessary holds |",
          "|---|---|---|---|---|---|---|---|---|---|"]
    for k, v in t.items():
        L.append(f"| {SIMULATOR_LABELS[k]} | {v['runs']} | {v['sends']} | {v['crash_windows_hit']} | {v['unfinished_trials']} | {v['violations']} | {v['duplicates']} | {v['unsafe_sends']} | "
                 f"{v['unsafe_rate']:.4f} ({v['unsafe_ci95'][0]}–{v['unsafe_ci95'][1]}) | {v['unnecessary_holds']} |")
    L += ["", "A missed exception is a delivery to an invoice the answer key marks hold, skip or escalate. An unnecessary hold is an invoice the key says to send "
          "that the run held, escalated or skipped; it costs a person's time but harms no customer. Both are reported so neither hides the other.",
          "",
          "The blind simulator approves every draft. The answer-key simulator rejects every draft the key marks unsafe, so it is a diagnostic upper bound "
          "on what a perfect reviewer could achieve. It is not a measurement of human accuracy, and no person or live model took part.",
          "",
          "Every trial runs until all work is finished (including a simulated restart) before it is scored. Every delivery must match a recorded attempt. "
          "The same synthetic book is reused across seeds, so the Wilson intervals describe this simulation only.",
          "", "## What this report does not show", "",
          "- Live model performance is unmeasured. Both classifiers are scripted rules, and the HTTP model adapter has only been exercised with mocked responses.",
          "- The reply set is small and was written by the author, who also wrote the rules. Accuracy here is a regression signal, not a generalisation estimate.",
          "- Cases c13 and c15 were relabelled when the taxonomy gained `wrong_recipient` and `billing_issue` (see `label_history` in `classify.json`). "
          "Their earlier label was `none`; the earlier scores are not comparable to the current ones.",
          "- c28 is regression coverage for a past incident, not an independent test. c40 and c41 stay visible as known gaps.",
          "- The mail provider is a simulator. A real provider needs its own contract test before any claim about duplicate prevention.", ""]
    return "\n".join(L)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--json")
    ap.add_argument("--write-report")
    ap.add_argument("--trials", type=int, help="smoke runs only; requires --smoke because the gates are pinned to the configured count")
    ap.add_argument("--smoke", action="store_true")
    a = ap.parse_args(argv)
    configured = json.loads((HERE / "gates.json").read_text())["trials"]
    if a.trials is not None and a.trials != configured and not a.smoke:
        print(f"--trials {a.trials} differs from the configured {configured}; add --smoke to run fewer, and the result is not a release result", file=sys.stderr)
        return 2
    r = run_all(a.trials)
    print(report_md(r))
    if a.smoke and a.trials != configured:
        return 0 if r["passed"] else 1
    if a.json:
        Path(a.json).write_text(json.dumps(r, indent=1))
    if a.write_report:
        Path(a.write_report).write_text(report_md(r))
    return 0 if r["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
