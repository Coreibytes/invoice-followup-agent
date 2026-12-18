"""Keep cents through aggregation and display across multiple invoices."""
from decimal import Decimal

from arfollowup.site_data import book_totals, snapshot


def _book():
    record = snapshot("v2")
    for item in record["items"]:
        if item["invoice"] in ("INV-2043", "INV-2048"):
            item["amount_cents"] += 99
            item["amount"] = item["amount"].replace(".00", ".99")
    return record


def test_cents_survive_two_invoice_changes():
    totals = book_totals(_book(), 0)
    for key, expected in (("drafts", 2385198), ("overdue", 11326198)):
        shown = Decimal(totals[key]["money"].replace("$", "").replace(",", ""))
        assert shown * 100 == expected, f"{key} should use integer cents throughout aggregation"
