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
    intent: str  # paid_claim | promise_to_pay | dispute | extension_request | out_of_office | legal_threat | none
    confidence: float
    date: str | None = None
    evidence: str = ""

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
    "ar_manager": {"view", "approve_standard", "approve_high", "edit", "pii", "start_run"},
    "auditor": {"view", "pii"},
    "viewer": {"view"},
}
