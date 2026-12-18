from __future__ import annotations

from dataclasses import asdict, dataclass, field
from typing import Any


@dataclass(frozen=True)
class Customer:
    id: str
    name: str
    email: str
    contact: str
    phone: str
    tier: str  # enterprise | mid | smb


@dataclass(frozen=True)
class Invoice:
    id: str
    customer_id: str
    amount_cents: int
    due: str
    status: str = "open"  # open | paid | void
    currency: str = "USD"


@dataclass(frozen=True)
class Message:
    id: str
    customer_id: str
    received: str
    body: str
    invoice_id: str | None = None


@dataclass
class Classification:
    intent: str  # paid_claim | promise_to_pay | dispute | extension_request | out_of_office | legal_threat | stop_contact | wrong_recipient | billing_issue | none
    confidence: float
    date: str | None = None
    evidence: str = ""
    also: list[str] = field(default_factory=list)  # other signals in the same message; none of them is dropped
    message: str | None = None  # id of the customer message this reading belongs to
    received: str | None = None  # when that message arrived (business date)
    date_note: str | None = None  # why a date was ignored or sent for review

    # Keep the primary date for older clients. Never borrow it for a different signal.
    signal_dates: dict[str, str] = field(default_factory=dict)

    def date_for(self, intent: str) -> str | None:
        return self.date if intent == self.intent else self.signal_dates.get(intent)

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass
class Decision:
    action: str  # draft | hold | escalate | skip
    reason: str
    rule: str
    stage: int = 0
    hold_until: str | None = None
    owner: str | None = None  # who a human task goes to
    extra: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


ROLE_PERMS = {
    "ar_clerk": {"view", "approve_standard", "edit"},
    "ar_manager": {"view", "approve_standard", "approve_high", "edit", "pii", "start_run", "resolve"},
    "auditor": {"view", "pii"},
    "viewer": {"view"},
}


def can_approve(role: str, required_role: str) -> bool:
    """A manager-level draft needs 'approve_high'; a standard one needs 'approve_standard'. No fallbacks."""
    need = "approve_high" if required_role == "ar_manager" else "approve_standard"
    return need in ROLE_PERMS.get(role, set())
