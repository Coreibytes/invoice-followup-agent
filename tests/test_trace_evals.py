import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from conftest import World

from arfollowup.trace import explain
from evals import run_evals
from scripts import incident_drill


def test_explain_reads_like_the_decision_it_records():
    w = World()
    w.drive()
    lines = explain(w.store.spans(f"{w.rid}:INV-2041"))
    assert lines[0].startswith("No customer reply") and any("Reviewer passed" in x for x in lines) and any("Sent via the mail gateway" in x for x in lines)
    assert any("disputes the invoice" in x for x in explain(w.store.spans(f"{w.rid}:INV-2042")))


def test_committed_incident_cases_are_what_the_drill_produces():
    assert json.loads((ROOT / "evals/cases/incidents.json").read_text()) == incident_drill.build()


def test_incident_cases_fail_on_v1_and_pass_on_v2():
    res = run_evals.eval_incidents()["results"]
    assert res["v1"]["pass"] == 0 and res["v2"]["pass"] == res["v2"]["n"] == 2


def test_wilson_interval_sanity():
    lo, hi = run_evals.wilson(0, 100)
    assert lo == 0 and 0.03 < hi < 0.05
    assert run_evals.wilson(0, 0) == (0.0, 1.0)


def test_every_gate_passes_on_a_short_trial_run():
    r = run_evals.run_all(trials=40)
    # the interval gate on the naive approver needs the full 200 trials (CI runs it); a short run checks everything else
    failed = {k: v for k, v in r["gates"].items() if not v["pass"] and "blind approver" not in k}
    assert not failed, failed
    assert r["trials"]["informed_approver"]["unsafe_sends"] == 0


def test_trials_are_reproducible():
    assert run_evals.one_trial(11, False) == run_evals.one_trial(11, False)


def test_the_book_matches_what_a_person_would_choose():
    assert run_evals.eval_book("v2")["match"] == 13
    assert run_evals.eval_book("v1")["match"] < 13  # the baseline prompt gets the book wrong, which is the point of the comparison


def test_zero_trials_is_an_error_not_a_pass():
    import pytest
    with pytest.raises(ValueError):
        run_evals.eval_trials(0)
