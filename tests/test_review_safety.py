"""Financial copy, edited messages and one extension offer per unresolved request."""
from dataclasses import replace

import pytest
from conftest import World
from test_api import api  # noqa: F401

from arfollowup.engine import ReviewFailed, StaleApproval


@pytest.mark.parametrize("addition", [
    "You can wait another 30 days to pay. No penalties will apply.",
    "We'll accept half of the invoice as full settlement.",
    "Please include the invoice number. We can give you another month.",
    "P.S. Our office is closed on Feb 31.",
])
def test_arbitrary_payment_terms_cannot_enter_the_courtesy_slot(world, addition):
    world.eng.run(world.rid)
    item = f"{world.rid}:INV-2043"
    current = world.store.q("SELECT * FROM drafts WHERE item_id=?", item)[0]
    with pytest.raises(ReviewFailed):
        world.eng.edit_draft(item, "pat", "ar_clerk", current["subject"], current["body"] + "\n" + addition, version=1)
    assert world.store.item(item)["version"] == 1


def test_benign_postscript_keeps_the_valid_clerk_path(world):
    world.eng.run(world.rid)
    item = f"{world.rid}:INV-2043"
    current = world.store.q("SELECT * FROM drafts WHERE item_id=?", item)[0]
    body = current["body"] + "\nP.S. Our office is closed on January 1."
    world.eng.edit_draft(item, "pat", "ar_clerk", current["subject"], body, version=1)
    world.eng.decide_approval(item, "lee", "ar_clerk", "approve", version=2)
    world.eng.run(world.rid)
    assert [m["body"] for m in world.gw.deliveries] == [body]


def test_revised_message_requires_a_new_review_and_retains_both_resolutions(api):  # noqa: F811
    w, call = api
    w.eng.run(w.rid)
    target = f"/items/{w.rid}:INV-2042"
    route = "/customers/C2/resolve"
    msg = {"message": "M-901", "note": "Procurement confirmed the rate card."}
    assert call("POST", route, "tok-manager", msg)[0] == 422
    msg["revision"] = call("GET", target, "tok-manager")[1]["resolution_revision"]
    assert call("POST", route, "tok-manager", msg)[0] == 200
    w.eng.run(w.rid)
    assert w.states()["INV-2042"] == "AWAITING_APPROVAL"
    idx = next(i for i, m in enumerate(w.ledger.messages) if m.id == "M-901")
    w.ledger.messages[idx] = replace(w.ledger.messages[idx], body="We dispute both line items on the replacement invoice.")
    with pytest.raises(StaleApproval):
        w.eng.resolve("C2", "M-901", "morgan", "ar_manager", msg["note"])
    w.eng.run(w.rid)
    assert w.states()["INV-2042"] == "ESCALATED"
    assert call("POST", route, "tok-manager", msg)[0] == 409
    msg["revision"] = call("GET", target, "tok-manager")[1]["resolution_revision"]
    msg["note"] = "Both lines were checked with procurement."
    assert call("POST", route, "tok-clerk", msg)[0] == 403
    assert call("POST", route, "tok-manager", msg)[0] == 200
    w.eng.run(w.rid)
    assert w.states()["INV-2042"] == "AWAITING_APPROVAL"
    assert w.states()["INV-2052"] == "AWAITING_APPROVAL"
    assert not w.gw.deliveries
    audit = [e["payload"] for e in w.store.events(w.rid) if e["kind"] == "resolution_recorded"]
    assert len(audit) == 2 and audit[0]["revision"] != audit[1]["revision"] and w.store.verify_chain()


def test_unreviewed_correction_invalidates_resolution_even_on_blocked_items(world):
    world.eng.run(world.rid)
    idx = next(i for i, m in enumerate(world.ledger.messages) if m.id == "M-901")
    world.ledger.messages[idx] = replace(world.ledger.messages[idx], body="Our attorney will contact you. Stop contacting us.")
    with pytest.raises(StaleApproval):
        world.eng.resolve("C2", "M-901", "morgan", "ar_manager", "Rate discrepancy resolved")
    world.eng.run(world.rid)
    row = world.store.item(f"{world.rid}:INV-2042")
    assert row["state"] == "ESCALATED" and row["data"]["cls"]["intent"] == "legal_threat"
    assert world.states()["INV-2052"] == "HELD" and not world.gw.deliveries


def test_delayed_extension_is_redrafted_then_held_pending_a_recorded_outcome():
    w = World()
    w.eng.run(w.rid)
    item = f"{w.rid}:INV-2048"
    w.eng.decide_approval(item, "reviewer", "ar_manager", "approve", version=1)
    w.clock.advance(15 * 86400)
    w.eng.run(w.rid)
    assert not w.gw.deliveries
    row = w.store.item(item)
    assert row["state"] == "AWAITING_APPROVAL" and row["version"] > 1
    assert row["data"]["ctx"]["extended_due"] == "2027-01-15"
    w.eng.decide_approval(item, "reviewer", "ar_manager", "approve", version=row["version"])
    w.eng.run(w.rid)
    assert len(w.gw.deliveries) == 1 and "2027-01-15" in w.gw.deliveries[0]["body"]
    w.clock.advance(4 * 86400)
    run = w.eng.start_run(as_of=w.eng.today())
    w.eng.run(run)
    next_item = f"{run}:INV-2048"
    row = w.store.item(next_item)
    assert row["state"] == "HELD" and row["data"]["decision"]["owner"] == "ar_manager"
    w.eng.resolve("C8", "M-905", "reviewer", "ar_manager", "Customer declined the offer, original terms remain.")
    w.eng.run(run)
    row = w.store.item(next_item)
    assert row["state"] == "AWAITING_APPROVAL" and row["data"]["ctx"]["kind"] == "reminder"
    assert len(w.gw.deliveries) == 1


def test_missing_dispute_history_cannot_release_contact_on_the_next_run(world):
    world.eng.run(world.rid)
    assert world.states()["INV-2042"] == "ESCALATED"
    messages = world.ledger.messages
    world.ledger.messages = [m for m in messages if m.id != "M-901"]
    world.rid = world.eng.start_run("missing-mail")
    world.eng.run(world.rid)
    assert world.states()["INV-2042"] == world.states()["INV-2052"] == "HELD"
    assert world.states()["INV-2043"] == "AWAITING_APPROVAL"
    world.ledger.messages = messages
    world.eng.run(world.rid)
    world.eng.resolve("C2", "M-901", "manager", "ar_manager", "Checked rate card with procurement")
    world.eng.run(world.rid)
    assert world.states()["INV-2042"] == world.states()["INV-2052"] == "AWAITING_APPROVAL"
    assert not world.gw.deliveries


def test_duplicate_resolution_request_preserves_new_approval(api):  # noqa: F811
    w, call = api
    w.eng.run(w.rid)
    iid = f"{w.rid}:INV-2042"
    endpoint = "/customers/C2/resolve"
    msg = {"message": "M-901", "note": "Confirmed rates with procurement.",
           "revision": call("GET", f"/items/{iid}", "tok-manager")[1]["resolution_revision"]}
    assert call("POST", endpoint, "tok-manager", msg)[0] == 200
    w.eng.run(w.rid)
    version = w.store.item(iid)["version"]
    w.eng.decide_approval(iid, "morgan", "ar_manager", "approve", version=version)
    status, body = call("POST", endpoint, "tok-manager", msg)
    assert status == 200 and body["already_resolved"] and not body["reassessed"]
    assert w.store.item(iid)["version"] == version and w.store.item(iid)["state"] == "APPROVED"
    assert len(w.store.q("SELECT * FROM resolution_reviews")) == 1
