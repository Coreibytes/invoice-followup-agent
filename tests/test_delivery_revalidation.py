"""Exercise changes between approval, the outbox and a provider handoff."""
from dataclasses import replace

import pytest

from arfollowup.engine import PermissionDenied, ReviewFailed
from arfollowup.schema import Message


def _approved(world):
    world.eng.run(world.rid)
    item = world.rid + ":INV-2043"
    world.eng.decide_approval(item, "pat", "ar_clerk", "approve", version=1)
    return item


def test_partial_payment_between_immediate_attempts_requires_new_approval(world):
    item = _approved(world)
    world.gw.faults = ["transient"]

    def post_payment(_delay):
        world.ledger.invoices["INV-2043"] = replace(world.ledger.invoices["INV-2043"], amount_cents=150_000)

    world.eng.sleep = post_payment
    world.eng.run(world.rid)
    assert not world.gw.deliveries
    new = world.store.item(item)
    assert new["state"] == "AWAITING_APPROVAL" and new["version"] == 2
    world.eng.decide_approval(item, "pat", "ar_clerk", "approve", version=2)
    world.eng.run(world.rid)
    assert len(world.gw.deliveries) == 1
    body = world.gw.deliveries[0]["body"]
    assert "$1,500.00" in body and "$2,150.00" not in body


def test_exact_threshold_requires_manager_after_balance_correction(world):
    item = _approved(world)
    world.ledger.invoices["INV-2043"] = replace(world.ledger.invoices["INV-2043"], amount_cents=1_000_000)
    world.eng.run(world.rid)
    assert not world.gw.deliveries
    with pytest.raises(PermissionDenied):
        world.eng.decide_approval(item, "pat", "ar_clerk", "approve", version=2)
    world.eng.decide_approval(item, "morgan", "ar_manager", "approve", version=2)
    world.eng.run(world.rid)
    assert len(world.gw.deliveries) == 1
    assert "$10,000.00" in world.gw.deliveries[0]["body"]


def test_new_sibling_reply_in_outbox_window_blocks_dispatch(world):
    item = _approved(world)
    world.eng._advance(item, stop_at="SENDING")
    world.ledger.add_message(Message("additional", "C3", "2026-12-17", "We dispute this invoice.", "INV-2049"))
    world.eng.run(world.rid)
    assert not world.gw.deliveries
    assert world.store.item(item)["state"] == "HELD"


@pytest.mark.parametrize("change", ["invoice", "date", "link"])
def test_conflicting_individual_facts_fail_review(world, change):
    world.eng.run(world.rid)
    item = world.rid + ":INV-2043"
    draft = world.store.q("SELECT * FROM drafts WHERE item_id=?", item)[0]
    subject, body = draft["subject"], draft["body"]
    if change == "invoice":
        subject = "Reminder for INV-2041"
    elif change == "date":
        subject = "Invoice INV-2043 due 2026-12-29"
    else:
        body = body.replace("https://pay.example/", "https://another.example/")
    with pytest.raises(ReviewFailed):
        world.eng.edit_draft(item, "pat", "ar_clerk", subject, body)
