import pytest

from arfollowup.data import Ledger
from arfollowup.policy import COLLECTIONS_DAYS, decide, required_role, stage_for
from arfollowup.schema import Classification, Invoice

L = Ledger()
NONE = Classification("none", 1.0)


def inv(days_overdue, amount=100_000, status="open", cust="C3"):
    from arfollowup.util import add_days
    return Invoice("INV-X", cust, amount, add_days("2026-12-17", -days_overdue), status)


def go(i, cls=NONE, sib=None, recent=None, history=None):
    return decide(i, L.customers[i.customer_id], cls, sib or {}, recent or [], history=history)


@pytest.mark.parametrize("days,stage", [(0, 0), (-5, 0), (1, 1), (6, 1), (7, 2), (20, 2), (21, 3), (44, 3), (45, 4), (200, 4)])
def test_stage_boundaries(days, stage):
    assert stage_for(days) == stage


def test_not_open_or_not_overdue_is_skipped():
    assert go(inv(5, status="paid")).rule == "R0"
    assert go(inv(5, status="void")).action == "skip"
    assert go(inv(0)).rule == "R1" and go(inv(-3)).action == "skip"


@pytest.mark.parametrize("intent,rule", [("legal_threat", "R3"), ("dispute", "R4"), ("paid_claim", "R5")])
def test_replies_that_stop_a_chase(intent, rule):
    d = go(inv(10), Classification(intent, 0.9))
    assert (d.action, d.rule) == ("escalate", rule)


def test_low_confidence_goes_to_a_person_even_for_benign_reads():
    assert go(inv(10), Classification("promise_to_pay", 0.79, "2027-01-01")).rule == "R2"
    assert go(inv(10), Classification("none", 0.5)).action == "draft"
    assert go(inv(10), Classification("none", 0.05)).rule == "R2"  # a reply nobody could read is not "no reply"
    assert go(inv(10), Classification("refund_request", 0.99)).rule == "R2"  # a label the policy does not know goes to a person
    assert go(inv(10), Classification("dispute", 0.8)).rule == "R4"  # exactly at the threshold is accepted


def test_sibling_flag_holds_other_invoices_but_not_for_benign_intents():
    assert go(inv(10), NONE, {"INV-Y": Classification("dispute", 0.9)}).rule == "R6:dispute"
    assert go(inv(10), NONE, {"INV-Y": Classification("extension_request", 0.9)}).action == "draft"
    assert go(inv(10), NONE, {"INV-Y": Classification("dispute", 0.5)}).rule == "R6:dispute"  # a doubtful dispute still holds the others


def test_promise_in_the_future_holds_and_a_broken_promise_does_not():
    assert go(inv(30), Classification("promise_to_pay", 0.9, "2026-12-23")).hold_until == "2026-12-24"
    assert go(inv(30), Classification("promise_to_pay", 0.9, "2026-12-10")).action == "draft"
    unclear = go(inv(30), Classification("promise_to_pay", 0.9, None, message="M-unclear"))
    assert unclear.action == "escalate" and unclear.extra["source"] == "M-unclear"


def test_out_of_office_without_date_defaults_to_three_days():
    assert go(inv(10), Classification("out_of_office", 0.9)).hold_until == "2026-12-20"


def test_collections_is_never_automated():
    assert go(inv(COLLECTIONS_DAYS - 1)).action == "draft"
    assert go(inv(COLLECTIONS_DAYS)).rule == "R9"


def test_an_older_threat_is_not_erased_by_a_newer_thanks():
    old = [Classification("legal_threat", 0.9), Classification("none", 0.7)]
    assert go(inv(10), NONE, history=old).rule == "R3b"
    assert go(inv(10), NONE, history=[Classification("none", 0.7)]).action == "draft"


def test_non_usd_invoices_go_to_a_person():
    i = Invoice("INV-X", "C3", 100_000, "2026-12-01", "open", "EUR")
    assert go(i).rule == "R12"


def test_cooldown_hold_ends_three_days_after_the_last_contact():
    assert go(inv(10), recent=[("C3", "2026-12-15")]).hold_until == "2026-12-18"


def test_cooldown():
    assert go(inv(10), recent=[("C3", "2026-12-16")]).rule == "R10"
    assert go(inv(10), recent=[("C3", "2026-12-14")]).action == "draft"  # exactly three days ago is fine
    assert go(inv(10), recent=[("C4", "2026-12-17")]).action == "draft"


def test_approval_role():
    c, e = L.customers["C3"], L.customers["C1"]
    d1 = go(inv(3, 500_000))
    assert required_role(inv(3, 500_000), c, d1) == "ar_clerk"
    assert required_role(inv(3, 1_000_000), c, d1) == "ar_manager"  # $10,000 exactly needs a manager
    assert required_role(inv(3, 999_999), c, d1) == "ar_clerk"
    assert required_role(inv(25), c, go(inv(25))) == "ar_manager"  # stage 3
    assert required_role(inv(10, cust="C1"), e, go(inv(10, cust="C1"))) == "ar_manager"  # enterprise from stage 2
    assert required_role(inv(3, cust="C1"), e, go(inv(3, cust="C1"))) == "ar_clerk"
    ext = go(inv(10), Classification("extension_request", 0.9))
    assert ext.extra["kind"] == "extension_offer" and required_role(inv(10), c, ext) == "ar_manager"
