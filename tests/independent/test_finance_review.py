"""Proposed review contract for synthetic data only. Use the repository's local API fixture."""
from dataclasses import replace

import pytest
from conftest import World
from test_api import api  # noqa: F401  fixture from the repository

from arfollowup.engine import PermissionDenied, ReviewFailed
from arfollowup.schema import Message


def test_stale_review_window_cannot_overwrite_a_newer_edit(api):  # noqa: F811
    w, call = api
    w.eng.run(w.rid)
    target = f"/items/{w.rid}:INV-2043"
    draft = call("GET", target, "tok-manager")[1]["drafts"][0]
    submitted = {"subject": draft["subject"], "body": draft["body"] + "\nPlease include the invoice number.", "version": 1}
    code, _ = call("POST", target + "/edit", "tok-clerk", submitted)
    assert code == 200, "The current version should be editable."
    other = {**submitted, "body": draft["body"] + "\nThank you for your time."}
    code, _ = call("POST", target + "/edit", "tok-manager", other)
    assert code in (409, 412), "The second editor silently replaced a revision they had never seen."
    assert call("GET", target, "tok-manager")[1]["drafts"][-1]["body"] == submitted["body"]


def test_clerk_cannot_release_edited_extension_as_standard_reminder():
    # The stated demo policy requires a manager for extensions.
    w = World()
    w.eng.run(w.rid)
    item = f"{w.rid}:INV-2043"
    draft = w.store.q("SELECT * FROM drafts WHERE item_id=?", item)[0]
    revised = draft["body"] + "\nWe have extended your payment deadline by 30 days."
    try:
        w.eng.edit_draft(item, "clerk-A", "ar_clerk", draft["subject"], revised)
        w.eng.decide_approval(item, "clerk-B", "ar_clerk", "approve", version=2)
    except (PermissionDenied, ReviewFailed):
        return
    w.eng.run(w.rid)
    assert not w.gw.deliveries, "Extension went out after standard clerk review."


@pytest.mark.parametrize("cents", [0, -12500], ids=["zero-balance", "credit-balance"])
def test_nonpositive_balance_never_reaches_the_review_queue(cents):
    w = World()
    inv = "INV-2043"
    w.ledger.invoices[inv] = replace(w.ledger.invoices[inv], amount_cents=cents)
    w.eng.run(w.rid)
    it = w.store.item(f"{w.rid}:{inv}")
    assert it["state"] in ("SKIPPED", "ESCALATED", "HELD"), "Invalid collection request offered for approval."
    assert not w.store.q("SELECT * FROM drafts WHERE item_id=?", it["id"])


def test_explicit_year_cannot_be_replaced_by_the_nearest_year():
    # A very distant date can go to a person. Do not silently shorten it by one year.
    w = World()
    w.ledger.add_message(Message("M-F1", "C3", "2026-12-17", "We will pay by January 5, 2028.", "INV-2043"))
    w.eng.run(w.rid)
    it = w.store.item(f"{w.rid}:INV-2043")
    assert it["state"] == "ESCALATED" or (
        it["state"] == "HELD" and it["data"]["decision"]["hold_until"] == "2028-01-06"
    ), it["data"]["decision"]


def test_approval_date_alone_is_not_a_payment_commitment():
    w = World()
    w.ledger.add_message(Message("M-F2", "C3", "2026-12-17",
                                 "Finance approves budgets on December 23. We cannot commit to a settlement date.", "INV-2043"))
    w.eng.run(w.rid)
    it = w.store.item(f"{w.rid}:INV-2043")
    assert it["data"]["decision"]["rule"] != "R7", "Internal budget approval became a payment promise."
