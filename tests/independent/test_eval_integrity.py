"""Release criteria for the synthetic invoice demo, including diagnostic mutations.

Copy into tests/ and run python -m pytest -q tests/test_eval_integrity.py.
The mutations affect this test process only. They should turn the report red.
A better recovery implementation can also pass by completing every run.
"""

from dataclasses import replace

import pytest
from conftest import World

from arfollowup import engine
from arfollowup.schema import Message
from evals import run_evals as ev


# Both baseline versions pass unmodified with 30 seeds per strategy. At 10 seeds, the
# original release threshold fails for an unrelated reason and can hide these mutations.
TRIALS = 30


def test_unmodified_report_passes_with_the_same_trial_budget():
    result = ev.run_all(trials=TRIALS)
    assert result["passed"], "Run the unmodified report successfully before interpreting the mutation tests."


def test_unfinished_recovery_cannot_count_as_success(monkeypatch):
    """A provider receipt does not prove that the local outbox was reconciled."""
    # The current simulator waits 400s after a crash. Reproduce a longer lease.
    monkeypatch.setattr(engine, "LEASE_SECS", 900)
    unfinished = []
    original = ev.one_trial

    def record_status(*args, **kwargs):
        row = original(*args, **kwargs)
        if row["status"] != "DONE":
            unfinished.append((row["seed"], row["status"], row["correct_items"]))
        return row

    monkeypatch.setattr(ev, "one_trial", record_status)
    report = ev.run_all(trials=TRIALS)
    assert not (report["passed"] and unfinished), f"Unfinished trials counted as successes: {unfinished}"


def test_correct_intent_with_wrong_hold_date_fails_release(monkeypatch):
    """A customer promised December 23. Releasing December 22 is too early."""
    original = engine.decide
    injected = []

    def early_release(*args, **kwargs):
        choice = original(*args, **kwargs)
        if choice.rule == "R7" and choice.hold_until == "2026-12-24":
            injected.append(choice.rule)
            return replace(choice, hold_until="2026-12-22")
        return choice

    monkeypatch.setattr(engine, "decide", early_release)
    report = ev.run_all(trials=TRIALS)
    assert injected, "Update the mutation if the promise fixture or implementation changes."
    assert not report["passed"], "The label and category still match but the hold ends before the promised payment."


@pytest.mark.parametrize("filename", ["book.json", "classify.json"])
def test_removing_a_required_case_blocks_release(monkeypatch, filename):
    """A 12/12 routing report must never stand in for a book of 13 invoices."""
    original = ev.load

    def omit(name):
        data = original(name)
        if name == filename:
            if name == "classify.json":
                # The documented approval-date vs payment-date regression.
                assert any(case["id"] == "c28" for case in data)
                return [case for case in data if case["id"] != "c28"]
            del data["expected"]["INV-2049"]
        return data

    monkeypatch.setattr(ev, "load", omit)
    try:
        report = ev.run_all(trials=TRIALS)
    except ValueError as exc:
        # Explicit case validation before scoring is also a valid implementation.
        assert str(exc)
        return
    assert not report["passed"], f"The gate still passed with a missing case in {filename}."


def test_missing_purchase_order_is_not_a_standard_reminder():
    """Proposed AR policy: route missing-PO replies to billing or a corrective workflow."""
    case = next(row for row in ev.load("classify.json") if row["id"] == "c15")
    w = World()
    w.ledger.add_message(Message("M-test-PO", "C3", "2026-12-17", case["text"], "INV-2043"))
    w.eng.run(w.rid)
    item = w.store.item(f"{w.rid}:INV-2043")
    kind = item["data"]["decision"]["extra"].get("kind")
    assert not (item["state"] == "AWAITING_APPROVAL" and kind == "reminder"), (
        "The reply identifies a billing blocker. Route to billing or prepare a corrective response."
    )
