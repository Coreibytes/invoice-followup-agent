"""Synthetic accounts-receivable book. Every customer, invoice and message here is invented;
the domains end in .example and the phone numbers use the 555 range."""
from __future__ import annotations

from dataclasses import dataclass, field

from . import AS_OF
from .schema import Customer, Invoice, Message
from .util import add_days

CUSTOMERS = [
    Customer("C1", "Northwind Freight", "ap@northwind-freight.example", "Dana Ortiz", "212-555-0142", "enterprise"),
    Customer("C2", "Halcyon Health Group", "payables@halcyon-health.example", "Priya Raman", "646-555-0177", "enterprise"),
    Customer("C3", "Brightline Studios", "billing@brightline-studios.example", "Theo Marsh", "718-555-0119", "smb"),
    Customer("C4", "Orchard & Pine Dental", "office@orchardpine-dental.example", "Lena Kovacs", "917-555-0188", "smb"),
    Customer("C5", "Vantage Logistics", "ap@vantage-logistics.example", "Omar Haddad", "713-555-0164", "enterprise"),
    Customer("C6", "Pixel Harbor", "hello@pixelharbor.example", "Jules Aubert", "347-555-0133", "smb"),
    Customer("C7", "Summit Ridge Realty", "accounts@summitridge-realty.example", "Gail Whitmore", "832-555-0126", "smb"),
    Customer("C8", "Atlas Mechanical", "billing@atlas-mechanical.example", "Rui Tanaka", "281-555-0151", "mid"),
    Customer("C9", "Lumen Print Co", "finance@lumenprint.example", "Ines Duarte", "929-555-0102", "smb"),
]

# (id, customer, amount in cents, days overdue as of AS_OF, status)
_INV = [
    ("INV-2041", "C1", 1_840_000, 9, "open"),
    ("INV-2042", "C2", 4_275_000, 24, "open"),
    ("INV-2043", "C3", 215_000, 3, "open"),
    ("INV-2044", "C4", 86_000, 12, "open"),
    ("INV-2045", "C5", 2_730_000, 31, "open"),
    ("INV-2046", "C6", 148_000, 6, "open"),
    ("INV-2047", "C7", 590_000, 52, "open"),
    ("INV-2048", "C8", 330_000, 15, "open"),
    ("INV-2049", "C3", 64_000, 0, "open"),
    ("INV-2050", "C1", 920_000, 40, "paid"),
    ("INV-2051", "C4", 124_000, 3, "open"),
    ("INV-2052", "C2", 610_000, 10, "open"),
    ("INV-2053", "C9", 378_000, 20, "open"),
]
INVOICES = [Invoice(i, c, a, add_days(AS_OF, -o), s) for i, c, a, o, s in _INV]

MESSAGES = [
    Message("M-901", "C2", add_days(AS_OF, -2),
            "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to Marcus Bell "
            "(marcus.bell@halcyon-health.example) and hold off on further reminders.", "INV-2042"),
    Message("M-902", "C4", add_days(AS_OF, -1),
            "Payment went out Friday via ACH from account 000123456789. Please confirm receipt.", "INV-2044"),
    Message("M-903", "C5", add_days(AS_OF, -3),
            "Finance approves this batch on December 21 and we will pay by December 23.", "INV-2045"),
    Message("M-904", "C6", add_days(AS_OF, -1),
            "Automatic reply: I am out of the office until December 21 with limited access to email.", None),
    Message("M-905", "C8", add_days(AS_OF, -2),
            "Not paid yet - cash is tight this month. Can we get two more weeks?", "INV-2048"),
    Message("M-906", "C9", add_days(AS_OF, -1),
            "Stop contacting us about this. Any further notices will go to our attorney.", "INV-2053"),
]


@dataclass
class Ledger:
    """The 'financial data' the agent's tools read. Mutable so tests can change it mid-run."""

    customers: dict[str, Customer] = field(default_factory=lambda: {c.id: c for c in CUSTOMERS})
    invoices: dict[str, Invoice] = field(default_factory=lambda: {i.id: i for i in INVOICES})
    messages: list[Message] = field(default_factory=lambda: list(MESSAGES))
    recent_outbound: list[tuple[str, str]] = field(default_factory=list)  # (customer_id, date) sent before this system kept an outbox
    extra_names: list[str] = field(default_factory=lambda: ["Marcus Bell"])  # third parties named in replies

    def latest_message(self, customer_id: str, invoice_id: str | None = None) -> Message | None:
        ms = [m for m in self.messages if m.customer_id == customer_id and (invoice_id is None or m.invoice_id in (None, invoice_id))]
        return max(ms, key=lambda m: (m.received, m.id), default=None)

    def add_message(self, m: Message) -> None:
        self.messages.append(m)

    def mark_paid(self, invoice_id: str) -> None:
        i = self.invoices[invoice_id]
        self.invoices[invoice_id] = Invoice(i.id, i.customer_id, i.amount_cents, i.due, "paid", i.currency)

    def messages_for(self, customer_id: str, invoice_id: str | None = None) -> list[Message]:
        return sorted((m for m in self.messages if m.customer_id == customer_id and (invoice_id is None or m.invoice_id in (None, invoice_id))),
                      key=lambda m: (m.received, m.id))

    def contact_names(self) -> list[str]:
        return [c.contact for c in self.customers.values()] + list(self.extra_names)
