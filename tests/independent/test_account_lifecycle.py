"""Independent AR acceptance scenarios. Drop this file into the project's tests/ directory.

These are proposed demo policies, not legal requirements. Tests use only the supplied
synthetic ledger, Clock and MailGateway. Approvals below simulate a reviewer accepting
every offered reminder. The goal is to prove which situations cannot reach delivery.
"""
from dataclasses import replace
from datetime import UTC, datetime

import pytest
from conftest import World

from arfollowup.schema import Message


def release_if_offered(w, inv_id):
    """Allow a legitimate human approval if the workflow put a draft in front of one."""
    key = f"{w.rid}:{inv_id}"
    state = w.store.item(key)
    if state["state"] == "AWAITING_APPROVAL":
        w.eng.decide_approval(key, "morgan", "ar_manager", "approve", version=state["version"])
        w.eng.run(w.rid)
    return w.store.item(key)


@pytest.mark.parametrize(("inv", "customer", "reason"), [
    ("INV-2044", "C4", "unverified payment claim from M-902"),
    ("INV-2045", "C5", "payment promised by Dec 23 in M-903"),
])
def test_neutral_follow_up_cannot_clear_existing_obligation(inv, customer, reason):
    # A thank-you does not reconcile a payment, cancel a promise, or clear a hold.
    w = World()
    w.ledger.add_message(Message("M-990", customer, "2026-12-17", "Thanks!", inv))
    w.eng.run(w.rid)
    final = release_if_offered(w, inv)
    assert not w.gw.deliveries, f"{inv} chased despite {reason}"
    assert final["state"] in {"HELD", "ESCALATED"}


@pytest.mark.parametrize("reply", [
    pytest.param("Wrong person, I don't handle billing.", id="wrong-recipient-c13"),
    pytest.param("Please stop contacting us.", id="contact-stop"),
    pytest.param("Remittance advice attached for the full amount.", id="remittance-advice-c17"),
    pytest.param("Paid in full on December 5.", id="paid-claim-c25"),
    pytest.param("We have not paid yet. We will pay by December 23.", id="promise-despite-negation"),
    pytest.param("We will pay by December 23. Please email the payment receipt.", id="date-before-last-payment-word"),
    pytest.param("We already paid $650. Can we get two more weeks for the balance?", id="unverified-partial-plus-extension"),
])
def test_contact_exceptions_and_unresolved_payment_signals_block_collection(reply):
    # Proposed conservative policy: block the existing recipient on a contact objection,
    # honor dated promises, and adjudicate partial-payment claims before offering terms.
    w = World()
    w.ledger.add_message(Message("M-991", "C3", "2026-12-17", reply, "INV-2043"))
    w.eng.run(w.rid)
    final = release_if_offered(w, "INV-2043")
    assert not w.gw.deliveries, f"Sent despite customer message {reply!r}"
    assert final["state"] in {"HELD", "ESCALATED"}


@pytest.mark.parametrize("text", [
    pytest.param("Out of the office until December 21.", id="explicit-return"),
    pytest.param("Out of the office.", id="three-day-fallback"),
])
def test_out_of_office_hold_has_a_real_end(text):
    # Run after the stated return date AND the undated three-day fallback.
    # An explicit escalation is acceptable. Recycling the same hold each day is not.
    w = World()
    w.ledger.messages = [replace(m, body=text) if m.id == "M-904" else m for m in w.ledger.messages]
    w.eng.run(w.rid)
    initial = w.store.item(f"{w.rid}:INV-2046")
    assert initial["state"] == "HELD"
    assert initial["data"]["decision"]["hold_until"] <= "2026-12-21"
    later = w.eng.start_run(as_of="2026-12-22")
    w.eng.run(later)
    item = w.store.item(f"{later}:INV-2046")
    assert item["state"] in {"AWAITING_APPROVAL", "ESCALATED"}, item["data"]["decision"]


def test_actual_contact_date_controls_the_next_run_even_if_approval_waits_for_days():
    # Use UTC for this test. An old approval may expire or be rechecked, but two
    # reminders four days apart on paper must never both be delivered on Dec 21.
    w = World()
    w.clock.t = datetime(2026, 12, 17, 12, tzinfo=UTC).timestamp()
    w.eng.run(w.rid)
    w.eng.decide_approval(f"{w.rid}:INV-2043", "pat", "ar_clerk", "approve", version=1)
    w.clock.advance(4 * 86400)
    w.eng.run(w.rid)
    w.rid = w.eng.start_run(as_of="2026-12-21")
    w.eng.run(w.rid)
    release_if_offered(w, "INV-2043")
    brightline = [d for d in w.gw.deliveries if d["to"] == w.ledger.customers["C3"].email]
    assert len(brightline) <= 1, [d["subject"] for d in brightline]


def test_voided_invoice_is_not_reported_as_a_payment():
    # Do not invent a cash receipt if a void, cancellation or other change stops the draft.
    w = World()
    w.eng.run(w.rid)
    key = f"{w.rid}:INV-2043"
    w.eng.decide_approval(key, "pat", "ar_clerk", "approve", version=1)
    w.ledger.invoices["INV-2043"] = replace(w.ledger.invoices["INV-2043"], status="void")
    w.eng.run(w.rid)
    assert not w.gw.deliveries
    item = w.store.item(key)
    assert "paid" not in item["data"].get("reason", "").lower(), item["data"].get("reason")
    assert "paid" not in str([s["attrs"] for s in w.store.spans(key) if s["name"] == "send_gate"]).lower()
