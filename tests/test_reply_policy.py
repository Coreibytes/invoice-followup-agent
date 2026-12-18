"""Regression examples for the scripted parser, independent expiry and conservative review."""
import pytest

from arfollowup.data import Ledger
from arfollowup.models import classify_v2
from arfollowup.policy import decide
from arfollowup.schema import Classification

BOOK = Ledger()


def route(cls, day="2026-12-17", history=None):
    return decide(BOOK.invoices["INV-2043"], BOOK.customers["C3"], cls, {}, [], as_of=day, history=history)


@pytest.mark.parametrize(("text", "intent", "owner"), [
    ("We're disputing the hours on this bill.", "dispute", "ar_manager"),
    ("We were charged twice for the same seats.", "dispute", "ar_manager"),
    ("We were invoiced by mistake.", "dispute", "ar_manager"),
    ("This inbox is no longer checked.", "wrong_recipient", "ar_clerk"),
    ("The old AP contact has left our firm.", "wrong_recipient", "ar_clerk"),
])
def test_exception_paraphrases_have_an_owner(text, intent, owner):
    cls = classify_v2(text)
    decision = route(cls)
    assert cls.intent == intent
    assert (decision.action, decision.owner) == ("escalate", owner)


@pytest.mark.parametrize("text", [
    "We’re not disputing your invoice.",
    "We aren’t going to contest this.",
    "There is no dispute.",
    "Thank you for the reminder.",
])
def test_ordinary_acknowledgements_remain_eligible(text):
    assert route(classify_v2(text)).action == "draft"


@pytest.mark.parametrize("text", [
    "We will pay next Friday.",
    "We'll settle after the holidays.",
    "We will pay when the change order is signed.",
    "We expect to pay on February 30.",
    "We will pay December 19 or December 22.",
    "We will pay on December 10, 2026.",
    "I won’t be able to pay by January 4.",
    "We cannot pay by December 23.",
    "We might pay by December 23.",
    "Approval is scheduled December 23. We will pay later.",
])
def test_uncertain_dates_need_confirmation(text):
    cls = classify_v2(text)
    assert cls.date_for("promise_to_pay") is None
    assert cls.date_note
    assert route(cls).action == "escalate"


@pytest.mark.parametrize("text", [
    "The invoice will be paid on January 3.",
    "We’ll pay via ACH on January 3.",
    "We will send payment by January 3.",
])
def test_promises_do_not_count_as_posted_payments(text):
    cls = classify_v2(text)
    assert cls.intent == "promise_to_pay"
    assert "paid_claim" not in cls.also
    assert route(cls).hold_until == "2027-01-04"


def test_latest_expiry_survives_storage_and_an_earlier_promise():
    read = classify_v2("We will pay on Dec 20. I am out of office until December 28.")
    cls = Classification(**read.to_dict())
    assert cls.date_for("promise_to_pay") == "2026-12-20"
    assert cls.date_for("out_of_office") == "2026-12-28"
    assert route(cls).hold_until == route(cls, "2026-12-22").hold_until == "2026-12-28"
    assert route(cls, "2026-12-28").action == "draft"


def test_promise_after_the_return_date_still_holds():
    read = classify_v2("I am on vacation until December 19. We will pay December 27.")
    assert route(read, "2026-12-20").hold_until == "2026-12-28"


def test_later_promise_across_messages_keeps_own_deadline():
    first = classify_v2("We will pay by December 21.")
    second = classify_v2("We will pay by December 29.")
    assert route(second, history=[first]).hold_until == "2026-12-30"


def test_expired_promise_does_not_erase_default_absence_window():
    read = classify_v2("We will pay December 18. I am on leave.")
    assert route(read, "2026-12-19").hold_until == "2026-12-20"
    assert route(read, "2026-12-20").action == "draft"


def test_date_parser_does_not_crash_on_leap_day_rollover():
    read = classify_v2("We will pay by February 29.", received="2024-12-17")
    assert read.date is None and read.confidence < 0.8
