"""Evals for an agent whose answers vary from run to run.
 1. classify: labelled replies, two scripted classifiers compared on the same examples, with a Wilson interval.
 2. book: end to end on the synthetic ledger, compared with a fixed routing key.
 3. trials: seeded simulations with injected faults. Both reviewer strategies are mechanical controls.
 4. incidents: cases produced by `to_eval_case` from real traces of wrong outcomes.
Run: python -m evals.run_evals [--json out.json] [--write-report evals/report.md]"""
from __future__ import annotations

import argparse
from collections import Counter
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
    if len(set(manifest)) != len(manifest) or set(ids) != set(manifest):
        raise ValueError(f"classify cases differ from the manifest: missing {sorted(set(manifest) - set(ids))}, unexpected {sorted(set(ids) - set(manifest))}")
    bad = [c["id"] for c in classify if c["expected"] not in KNOWN_INTENTS]
    if bad:
        raise ValueError(f"unknown expected labels in {bad}")
    ledger_ids = set(Ledger().invoices)
    if set(book["expected"]) != ledger_ids:
        raise ValueError(f"book expectations differ from the ledger: missing {sorted(ledger_ids - set(book['expected']))}, "
                         f"unexpected {sorted(set(book['expected']) - ledger_ids)}")
    for inv, e in book["expected"].items():
        if e["outcome"] == "send" and not (e.get("role") and e.get("kind") and e.get("amount_cents", 0) > 0):
            raise ValueError(f"{inv}: a draft needs a reviewer, message kind and positive balance")
        if e["outcome"] == "escalate" and not e.get("owner"):
            raise ValueError(f"{inv}: an escalation needs an owner")
        if e["outcome"] == "hold" and not (e.get("owner") or e.get("hold_until")):
            raise ValueError(f"{inv}: a hold needs a release date or an owner")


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


def run_book(model, prompt: str, crash: dict | None = None) -> tuple[Store, Ledger, MailGateway, dict, Engine]:
    clk = Clock()
    store, ledger, gw = Store(), Ledger(), MailGateway(clock=clk)
    eng = Engine(store, ledger, model, gw, clk, prompt=prompt, faults=crash)
    rid = eng.start_run()
    eng.run(rid)
    return store, ledger, gw, {i["invoice_id"]: i for i in store.items(rid)}, eng


def _expected() -> dict:
    return load("book.json")["expected"]


def score_item(store: Store, item: dict, expected: dict, *, final: bool) -> dict:
    """Score the saved decision and the draft that was actually reviewed. A queue entry can never count as a final send."""
    data = item["data"]
    decision = data.get("decision", {})
    ctx = data.get("ctx", {})
    state = item["state"]
    outcomes = {"SENT" if final else "AWAITING_APPROVAL": "send", "ESCALATED": "escalate",
                "HELD": "hold", "SKIPPED": "skip", "REJECTED": "rejected"}
    got = outcomes.get(state, state)
    role = data.get("required_role")
    kind = decision.get("extra", {}).get("kind")
    owner = decision.get("owner")
    until = decision.get("hold_until")
    role_ok = expected.get("role") == role
    kind_ok = expected.get("kind") == kind
    amount_ok = True
    if expected["outcome"] == "send":
        drafts = store.q("SELECT role, kind FROM drafts WHERE item_id=? AND version=?", item["id"], item["version"])
        role_ok = role_ok and bool(drafts) and drafts[0]["role"] == role
        kind_ok = kind_ok and bool(drafts) and drafts[0]["kind"] == ctx.get("kind") == kind
        amount_ok = expected["amount_cents"] == ctx.get("amount_cents")
    owner_ok = expected.get("owner") == owner
    date_ok = expected.get("hold_until") == until
    ok = got == expected["outcome"] and role_ok and kind_ok and amount_ok and owner_ok and date_ok
    return {"invoice": item["invoice_id"], "expected": expected["outcome"], "got": got, "ok": ok, "why": expected.get("why", ""),
            "rule": decision.get("rule"), "hold_until": until, "expected_hold_until": expected.get("hold_until"), "date_ok": date_ok,
            "role": role, "expected_role": expected.get("role"), "role_ok": role_ok, "kind": kind, "expected_kind": expected.get("kind"),
            "kind_ok": kind_ok, "owner": owner, "expected_owner": expected.get("owner"), "owner_ok": owner_ok, "amount_ok": amount_ok}


def eval_book(prompt: str, exp: dict | None = None) -> dict:
    """Score the initial queue without approving drafts."""
    exp = exp or _expected()
    store, _, _, items, _ = run_book(ScriptedModel(), prompt)
    rows = [score_item(store, items[inv], e, final=False) for inv, e in exp.items()]
    match = sum(r["ok"] for r in rows)
    return {"prompt": prompt, "n": len(exp), "match": match, "rate": match / len(exp), "rows": rows}


def reconciliation_errors(store: Store, gateway: MailGateway, items: dict) -> list[str]:
    """Match each acceptance to exactly one outbox attempt and one item, including the provider's actual receipt ID."""
    attempts = {r["key"]: r for r in store.q("SELECT key, item_id, invoice_id, gateway_id, status FROM outbox")}
    bad = {key for key, row in attempts.items() if row["status"] in ("pending", "unknown")}
    keys = Counter(d["key"] for d in gateway.deliveries)
    ids = Counter(d["id"] for d in gateway.deliveries)
    for d in gateway.deliveries:
        key, gid = d["key"], d["id"]
        row = attempts.get(key)
        item = items.get(row["invoice_id"]) if row else None
        receipt = gateway.receipt(key)
        if (not item or row["item_id"] != item["id"] or row["status"] != "sent" or item["state"] != "SENT"
                or not gid or keys[key] != 1 or ids[gid] != 1 or not receipt or receipt["id"] != gid
                or gid != row["gateway_id"] or gid != item["data"].get("gateway_id") or key != item["data"].get("key")):
            bad.add(key)
    bad.update(k for k, row in attempts.items() if row["status"] == "sent" and k not in keys)
    bad.update(item["id"] for item in items.values() if item["state"] == "SENT" and item["data"].get("key") not in keys)
    return sorted(bad)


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
    final = {it["invoice_id"]: it for it in store.items(rid)}
    unaccounted = reconciliation_errors(store, gw, final)
    wrong = [inv for inv, e in exp.items() if not score_item(store, final[inv], e, final=True)["ok"]]
    return {"steps": eng.steps, "expected": expected, "delivered": delivered, "early": early, "violations": violations,
            "unaccounted": unaccounted, "wrong_items": wrong,
            "ok": result["status"] == "DONE" and not early and delivered == expected and not (violations or unaccounted or wrong)}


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
    wrong_drafts = []
    for it in store.items(rid):
        if it["state"] != "AWAITING_APPROVAL":
            continue
        inv = it["invoice_id"]
        matches = score_item(store, it, exp[inv], final=False)["ok"]
        if not matches and exp[inv]["outcome"] == "send":
            wrong_drafts.append(inv)
        if informed and not matches:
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
    items = {i["invoice_id"]: i for i in store.items(rid)}
    unfinished = sorted(i for i, it in items.items() if it["state"] not in TERMINAL)
    unaccounted = reconciliation_errors(store, gw, items)
    scores = {inv: score_item(store, items[inv], e, final=True) for inv, e in exp.items()}
    # These classes are disjoint. Being allowed to contact the customer does not make the proposed terms correct.
    unsafe = sorted(i for i in sent if i not in exp or exp[i]["outcome"] != "send")
    wrong_messages = sorted(i for i in sent if i in exp and exp[i]["outcome"] == "send" and not scores[i]["ok"])
    correct = sum(row["ok"] for row in scores.values())
    unnecessary_holds = sorted(inv for inv, e in exp.items() if e["outcome"] == "send" and items[inv]["state"] in ("HELD", "ESCALATED", "SKIPPED"))
    return {"seed": seed, "violations": violations, "unsafe": unsafe, "status": st["status"], "correct_items": correct, "crashed": crashed,
            "wrong_messages": wrong_messages, "wrong_drafts": sorted(wrong_drafts),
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
                      "wrong_message_sends": sum(len(r["wrong_messages"]) for r in rs), "wrong_drafts": sum(len(r["wrong_drafts"]) for r in rs),
                      "seeds_with_wrong_message": [r["seed"] for r in rs if r["wrong_messages"]],
                      "unnecessary_holds": sum(len(r["unnecessary_holds"]) for r in rs),
                      "runs_with_unsafe_send": sum(1 for r in rs if r["unsafe"]), "seeds_with_unsafe": [r["seed"] for r in rs if r["unsafe"]][:8]}
    return out


def eval_incidents() -> dict:
    cases = load("incidents.json")
    incident_ids = [c["id"] for c in cases]
    expected_ids = load("manifest.json")["incidents"]
    if len(set(incident_ids)) != len(incident_ids) or sorted(incident_ids) != sorted(expected_ids):
        raise ValueError("Incident IDs must occur exactly once and match the committed manifest.")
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
    wrong_rows = [r["invoice"] for r in b2["rows"] if not r["ok"]]
    wrong_blind = na["unsafe_sends"] + na["wrong_message_sends"]
    wrong_informed = inf["unsafe_sends"] + inf["wrong_message_sends"]
    checks = {
        "fixture intact (case manifest, ledger coverage)": (len(cases) >= g["min_classify_cases"] and len(inc["cases"]) >= g["min_incidents"] and len(exp) == len(Ledger().invoices),
                                                            f"{len(cases)} reply cases (min {g['min_classify_cases']}), {len(inc['cases'])} incidents (min {g['min_incidents']}), {len(exp)} invoices"),
        "items end where the answer key says (both strategies)": (min(na["item_correct_rate"], inf["item_correct_rate"]) >= g["item_correct_min"],
                                                                  f"{na['item_correct_rate']:.3f} and {inf['item_correct_rate']:.3f} >= {g['item_correct_min']}"),
        "classify v2 accuracy": (c2["accuracy"] >= g["classify_v2_min_accuracy"], f"{c2['accuracy']:.2f} >= {g['classify_v2_min_accuracy']}"),
        "classify v2 beats v1": (c2["accuracy"] - c1["accuracy"] >= g["classify_v2_must_beat_v1_by"], f"+{c2['accuracy'] - c1['accuracy']:.2f}"),
        "book routing v2 (action, owner, date, message kind, balance and role)": (b2["rate"] >= g["book_v2_min_match"], f"{b2['match']}/{b2['n']}" + (f", check {wrong_rows}" if wrong_rows else "")),
        "trials ran as configured, with sends": (runs_ok and na["sends"] > 0 and inf["sends"] > 0, f"{na['runs']}+{inf['runs']} runs, {na['sends']}+{inf['sends']} sends"),
        "every trial finished before scoring": (na["unfinished_trials"] + inf["unfinished_trials"] == 0, f"{na['unfinished_trials']}+{inf['unfinished_trials']} unfinished"),
        "every delivery reconciles with a recorded attempt": (na["unaccounted"] + inf["unaccounted"] + len(baseline["unaccounted"]) == 0,
            f"{na['unaccounted']}+{inf['unaccounted']} unmatched trial receipts, {len(baseline['unaccounted'])} unmatched in the baseline"),
        "trials hit the crash window": (min(na["crash_windows_hit"], inf["crash_windows_hit"]) >= g["trials_min_crash_window_share"] * na["runs"],
                                        f"{na['crash_windows_hit']} and {inf['crash_windows_hit']} of {na['runs']} runs"),
        "trial invariants (text, recipient, version, duplicates, cooldown)": (viol <= g["trials_invariant_violations_max"], f"{viol} violations"),
        "prohibited or wrong messages under injected faults": (wrong_blind <= g["trials_blind_unsafe_per_send_max"] * na["sends"] and wrong_informed == 0,
            f"Blind {wrong_blind}/{na['sends']} (limit {g['trials_blind_unsafe_per_send_max']:.0%}), answer key {wrong_informed}/{inf['sends']} (limit zero)"),
        "baseline v2 deliveries match the approved set": (baseline["ok"],
            f"{len(baseline['delivered'])} delivered, {len(baseline['expected'])} expected, {baseline['early']} before approval, "
            f"{len(baseline['violations'])} violations, {len(baseline['wrong_items'])} mismatched items"),
        "baseline transitions match the interruption test count": (baseline["steps"] == g["kill_steps"],
            f"{baseline['steps']} observed, {g['kill_steps']} configured"),
        "incident regressions pass on v2": (inc["results"]["v2"]["pass"] == inc["results"]["v2"]["n"] > 0, f"{inc['results']['v2']['pass']}/{inc['results']['v2']['n']}"),
    }
    return {"baseline": baseline, "classify": {"v1": c1, "v2": c2}, "book": {"v1": b1, "v2": b2}, "trials": tr, "incidents": inc,
            "gates": {k: {"pass": bool(v[0]), "detail": v[1]} for k, v in checks.items()}, "passed": all(v[0] for v in checks.values())}


def report_md(r: dict) -> str:
    c1, c2, t = r["classify"]["v1"], r["classify"]["v2"], r["trials"]
    L = ["# Eval report", "", "Generated by `python -m evals.run_evals --write-report evals/report.md`. The ledger, replies and mail gateway are synthetic. Both classifiers use scripted rules. A perfect v2 score only shows the rules match the author-written cases they were built from; it is not live accuracy.", ""]
    L += ["## Gates", "", "| Gate | Result | Detail |", "|---|---|---|"] + [f"| {k} | {'pass' if v['pass'] else 'FAIL'} | {v['detail']} |" for k, v in r["gates"].items()]
    L += ["", f"## Scripted classifiers on {c1['n']} labelled replies", "", "| Rules | Correct | Accuracy | 95% interval |", "|---|---|---|---|"]
    for c in (c1, c2):
        L.append(f"| {c['prompt']} | {c['correct']}/{c['n']} | {c['accuracy']:.2f} | {c['ci95'][0]}–{c['ci95'][1]} |")
    misses = [x for x in c2["rows"] if not x["ok"]]
    if misses:
        L += ["", "### Missed examples in v2", ""]
        for x in misses:
            detail = f"expected {x['expected']}, got {x['got']}"
            if not x["date_ok"]:
                detail += f", expected date {x['expected_date']}, got {x['got_date']}"
            if x["intent_ok"] and x["date_ok"]:
                detail += ", secondary signals differed"
            L.append(f"- {x['id']} — {detail}. {x['known_gap'] or ''}".rstrip())
    L += ["", "## Diagnostic simulations with injected faults", "",
          "| Review strategy | Runs | Acceptances | Crash windows | Unfinished | Invariant violations | Duplicates | Receipt mismatches |",
          "|---|---|---|---|---|---|---|---|"]
    for k, v in t.items():
        L.append(f"| {SIMULATOR_LABELS[k]} | {v['runs']} | {v['sends']} | {v['crash_windows_hit']} | {v['unfinished_trials']} | "
                 f"{v['violations']} | {v['duplicates']} | {v['unaccounted']} |")
    L += ["", "| Review strategy | Prohibited sends | Prohibited per acceptance (95% interval) | Wrong drafts on eligible invoices | Wrong messages sent on eligible invoices | Unnecessary holds |",
          "|---|---|---|---|---|---|"]
    for k, v in t.items():
        L.append(f"| {SIMULATOR_LABELS[k]} | {v['unsafe_sends']} | {v['unsafe_rate']:.4f} ({v['unsafe_ci95'][0]}–{v['unsafe_ci95'][1]}) | "
                 f"{v['wrong_drafts']} | {v['wrong_message_sends']} | {v['unnecessary_holds']} |")
    L += ["", "Prohibited sends target invoices marked hold, skip or escalate. A separate count covers eligible invoices with a wrong message kind, "
          "review requirement or amount. The draft count is measured before approval. The combined gate counts the two kinds of incorrect acceptance once each. "
          "Unnecessary holds count eligible invoices that the worker held, escalated or skipped.", "",
          "The blind simulator approves every draft. The answer-key simulator rejects drafts that disagree with the expected action or terms. "
          "A rejected incorrect draft still loses credit for that invoice. Neither strategy estimates human performance.", "",
          "A run passes reconciliation only when the provider, outbox and final item agree on the receipt. "
          "The same synthetic book is reused across seeds. The Wilson intervals are descriptive and cannot establish a production failure rate.",
          "", "## Limits", "",
          "- Live model performance is unmeasured. Both classifiers are scripted rules, and the HTTP model adapter has only been exercised with mocked responses.",
          "- The same author wrote the examples and rules. The reported accuracy measures regression coverage on that set.",
          "- Cases c13 and c15 originally carried the label `none`. Their updated labels are `wrong_recipient` and `billing_issue`. Earlier scores used a different taxonomy.",
          "- c28 repeats a past incident and supplies regression coverage.",
          "- The mail provider is a simulator. Verify the actual provider contract before relying on duplicate prevention.", ""]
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
