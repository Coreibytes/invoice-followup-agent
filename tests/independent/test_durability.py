"""Cross-run acceptance cases. Copy into tests/ and run with pytest.

Only the existing synthetic World is used. No timing races, real mail or network.
Two workers are deliberately interleaved at the established post-delivery crash point.
"""
from dataclasses import replace

import pytest
from conftest import World

from arfollowup.engine import SimulatedCrash, check_invariants
from arfollowup.schema import Invoice


def _approve_if_queued(w, engine, rid, inv):
    item = f"{rid}:{inv}"
    row = w.store.item(item)
    if row["state"] == "AWAITING_APPROVAL":
        engine.decide_approval(item, "morgan", "ar_manager", "approve", version=row["version"])


def _interrupt(w):
    with pytest.raises(SimulatedCrash):
        w.eng.run(w.rid)
    assert len(w.gw.deliveries) == 1
    assert "INV-2043" in w.gw.deliveries[0]["subject"]
    assert w.store.item(f"{w.rid}:INV-2043")["state"] == "SENDING"


def test_inflight_receipt_blocks_another_invoice_for_same_account():
    """A second worker may claim another item, but the three-day contact cooldown still applies."""
    w = World(faults={"after_gateway_before_mark": 1})
    w.ledger.invoices["INV-2070"] = Invoice("INV-2070", "C3", 90_000, "2026-12-10")
    w.eng.start_run(w.rid)
    w.eng.run(w.rid)
    for inv in ("INV-2043", "INV-2070"):
        _approve_if_queued(w, w.eng, w.rid, inv)
    _interrupt(w)
    second = w.engine("next-worker")
    second.run(w.rid)  # first lease is still active
    w.clock.advance(301)
    second.run(w.rid)
    assert len(w.gw.deliveries) == 1, "Two reminders reached the same account while receipt was pending."
    assert w.store.item(f"{w.rid}:INV-2043")["state"] == "SENT"
    assert not check_invariants(w.store, w.gw, w.ledger)


def test_new_run_cannot_claim_previous_runs_receipt_for_different_text():
    """A receipt for version A must never be attributed to version B, including across runs."""
    w = World(faults={"after_gateway_before_mark": 1})
    w.eng.run(w.rid)
    first = f"{w.rid}:INV-2043"
    _approve_if_queued(w, w.eng, w.rid, "INV-2043")
    _interrupt(w)
    second = w.engine("second-worker")
    other_run = second.start_run("manual-rerun")
    second.run(other_run)
    other_item = f"{other_run}:INV-2043"
    if w.store.item(other_item)["state"] == "AWAITING_APPROVAL":
        draft = w.store.q("SELECT * FROM drafts WHERE item_id=? ORDER BY version DESC LIMIT 1", other_item)[0]
        second.edit_draft(other_item, "pat", "ar_clerk", draft["subject"], draft["body"] + "\nPlease call our office.")
        _approve_if_queued(w, second, other_run, "INV-2043")
        second.run(other_run)
    w.clock.advance(301)
    second.run(w.rid)
    assert len(w.gw.deliveries) == 1
    assert w.store.item(other_item)["state"] != "SENT", "The second draft was never delivered."
    assert w.store.item(first)["state"] == "SENT"
    assert not check_invariants(w.store, w.gw, w.ledger)


def test_stage_change_does_not_reset_the_account_cooldown():
    """A stage 1 reminder day six and stage 2 day seven have different keys but the same recipient."""
    w = World(faults={"after_gateway_before_mark": 1})
    w.ledger.invoices["INV-2043"] = replace(w.ledger.invoices["INV-2043"], due="2026-12-11")
    w.eng.run(w.rid)
    _approve_if_queued(w, w.eng, w.rid, "INV-2043")
    _interrupt(w)
    w.clock.advance(86400)
    next_day = w.engine("next-day")
    rid = next_day.start_run("tomorrow", as_of="2026-12-18")
    next_day.run(rid)
    _approve_if_queued(w, next_day, rid, "INV-2043")
    next_day.run(rid)
    next_day.run(w.rid)
    assert len(w.gw.deliveries) == 1, "Stage advance bypassed the three-day contact cooldown."


def test_historical_send_validation_uses_handoff_facts():
    """A legitimate payment after sending cannot retroactively turn a safe reminder into a violation."""
    w = World()
    w.eng.run(w.rid)
    _approve_if_queued(w, w.eng, w.rid, "INV-2043")
    w.eng.run(w.rid)
    assert len(w.gw.deliveries) == 1
    assert not check_invariants(w.store, w.gw, w.ledger)
    w.clock.advance(3600)
    w.ledger.mark_paid("INV-2043")
    assert not check_invariants(w.store, w.gw, w.ledger), "Compare against dispatch facts, not later ledger state."
