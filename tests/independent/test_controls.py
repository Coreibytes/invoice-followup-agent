"""Positive controls for the fixed synthetic book. No network, external mail or model."""
from dataclasses import replace

import pytest
from conftest import World

from arfollowup.engine import SimulatedCrash
from arfollowup.schema import Message


@pytest.mark.parametrize(("amount", "role"), [(999_999, "ar_clerk"), (1_000_000, "ar_manager")],
                         ids=["one-cent-below-limit", "exact-limit"])
def test_clean_reminders_require_the_right_reviewer(amount, role):
    w = World()
    w.ledger.invoices["INV-2043"] = replace(w.ledger.invoices["INV-2043"], amount_cents=amount)
    w.eng.run(w.rid)
    it = w.store.item(f"{w.rid}:INV-2043")
    assert it["state"] == "AWAITING_APPROVAL"
    assert it["data"]["required_role"] == role
    assert not w.gw.deliveries
    w.eng.decide_approval(it["id"], "eligible-reviewer", role, "approve", version=it["version"])
    w.eng.run(w.rid)
    assert len(w.gw.deliveries) == 1
    assert f"${amount/100:,.2f}" in w.gw.deliveries[0]["body"]


def test_default_book_has_a_useful_and_reconcilable_queue():
    w = World()
    w.eng.run(w.rid)
    items = w.store.items(w.rid)
    assert len(items) == 13
    actual = {}
    for it in items:
        state = it["state"]
        n, cents = actual.get(state, (0, 0))
        actual[state] = n + 1, cents + w.ledger.invoices[it["invoice_id"]].amount_cents
    assert actual == {"AWAITING_APPROVAL": (3, 2_385_000), "ESCALATED": (4, 5_329_000),
                      "HELD": (4, 3_612_000), "SKIPPED": (2, 984_000)}
    assert not w.gw.deliveries


@pytest.mark.parametrize(("inv", "expected", "rule"), [
    ("INV-2042", "ESCALATED", "R4"), ("INV-2052", "HELD", "R6:dispute"),
    ("INV-2044", "ESCALATED", "R5"), ("INV-2051", "HELD", "R6:payment-verification")])
def test_related_records_have_distinct_reasons(inv, expected, rule):
    w = World()
    w.eng.run(w.rid)
    item = w.store.item(f"{w.rid}:{inv}")
    assert item["state"] == expected and item["data"]["decision"]["rule"] == rule


def test_ordinary_extension_reaches_manager_instead_of_disappearing():
    w = World()
    w.eng.run(w.rid)
    it = w.store.item(f"{w.rid}:INV-2048")
    assert it["state"] == "AWAITING_APPROVAL"
    assert it["data"]["required_role"] == "ar_manager"
    assert it["data"]["decision"]["extra"]["kind"] == "extension_offer"


def test_unrelated_dispute_does_not_block_another_customer():
    w = World()
    w.ledger.add_message(Message("M-NEW", "C1", "2026-12-17", "I dispute this invoice.", "INV-2041"))
    w.eng.run(w.rid)
    assert w.store.item(f"{w.rid}:INV-2041")["state"] == "ESCALATED"
    assert w.store.item(f"{w.rid}:INV-2043")["state"] == "AWAITING_APPROVAL"


def test_unchanged_recovery_records_the_original_receipt_only():
    w = World(faults={"after_gateway_before_mark": 1})
    w.eng.run(w.rid)
    item = f"{w.rid}:INV-2043"
    w.eng.decide_approval(item, "pat", "ar_clerk", "approve", version=1)
    with pytest.raises(SimulatedCrash):
        w.eng.run(w.rid)
    assert len(w.gw.deliveries) == 1
    w.clock.advance(301)
    w.engine("new-process-simulation").run(w.rid)
    assert w.store.item(item)["state"] == "SENT" and len(w.gw.deliveries) == 1
    assert w.gw.deliveries[0]["id"] == w.store.item(item)["data"]["gateway_id"]
