"""What code decides. The model only reads replies and writes words; every send/hold/escalate
decision, every approval requirement and every amount comes from this file."""
from __future__ import annotations

from . import AS_OF
from .schema import Classification, Customer, Decision, Invoice
from .util import add_days, days_between

HIGH_VALUE_CENTS = 1_000_000  # $10,000
MIN_CONFIDENCE = 0.80
MIN_NONE_CONFIDENCE = 0.50  # "the reply says nothing that matters" needs less certainty than a claim, but not none
KNOWN_INTENTS = {"paid_claim", "promise_to_pay", "dispute", "extension_request", "out_of_office", "legal_threat", "none"}
COOLDOWN_DAYS = 3
COLLECTIONS_DAYS = 45
CUSTOMER_HOLD_INTENTS = {"dispute": "dispute", "legal_threat": "legal", "paid_claim": "payment-verification"}


def stage_for(days_overdue: int) -> int:
    if days_overdue < 1:
        return 0
    if days_overdue <= 6:
        return 1
    if days_overdue <= 20:
        return 2
    if days_overdue < COLLECTIONS_DAYS:
        return 3
    return 4


def customer_flag(sibling_cls: dict[str, Classification], own_invoice: str) -> tuple[str, str] | None:
    """A dispute, legal threat or payment claim on ANY invoice of a customer holds the others, however sure the read was:
    holding a chase is the cheap mistake, chasing a disputing customer is the expensive one."""
    for inv_id, c in sorted(sibling_cls.items()):
        if inv_id.split("#")[0] != own_invoice and c.intent in CUSTOMER_HOLD_INTENTS:
            return CUSTOMER_HOLD_INTENTS[c.intent], inv_id.split("#")[0]
    return None


def decide(inv: Invoice, cust: Customer, cls: Classification, sibling_cls: dict[str, Classification],
           recent_outbound: list[tuple[str, str]], as_of: str = AS_OF, history: list[Classification] | None = None,
           cooldown_days: int = COOLDOWN_DAYS) -> Decision:
    overdue = days_between(as_of, inv.due)
    if inv.status != "open":
        return Decision("skip", f"invoice is {inv.status}", "R0")
    if overdue < 1:
        return Decision("skip", "not overdue yet", "R1")
    stage = stage_for(overdue)
    if inv.currency != "USD":
        return Decision("escalate", f"{inv.currency} invoice; amounts and thresholds here are USD only", "R12", stage, owner="ar_clerk")
    if cls.intent not in KNOWN_INTENTS:
        return Decision("escalate", f"reply read as an unknown label '{cls.intent}'", "R2", stage, owner="ar_clerk")
    floor = MIN_NONE_CONFIDENCE if cls.intent == "none" else MIN_CONFIDENCE
    if cls.confidence < floor:
        return Decision("escalate", f"reply read as '{cls.intent}' at {cls.confidence:.2f}, below {floor:.2f}", "R2", stage, owner="ar_clerk")
    if cls.intent == "legal_threat":
        return Decision("escalate", "customer mentions an attorney; no further contact until a person decides", "R3", stage, owner="ar_manager")
    if cls.intent == "dispute":
        return Decision("escalate", "customer disputes the invoice; route to the account owner", "R4", stage, owner="ar_manager")
    if cls.intent == "paid_claim":
        return Decision("escalate", "customer says it paid, ledger shows open; check the bank before chasing", "R5", stage, owner="ar_clerk")
    if any(h.intent in ("legal_threat", "dispute") for h in (history or [])):
        return Decision("escalate", "an earlier message from this customer disputed the invoice or mentioned an attorney; a person confirms it is resolved", "R3b",
                        stage, owner="ar_manager")
    flag = customer_flag(sibling_cls, inv.id)
    if flag:
        return Decision("hold", f"another invoice for this customer is flagged ({flag[0]} on {flag[1]})", f"R6:{flag[0]}", stage, owner="ar_clerk")
    if cls.intent == "promise_to_pay" and cls.date and cls.date >= as_of:
        return Decision("hold", f"customer promised payment by {cls.date}", "R7", stage, hold_until=add_days(cls.date, 1))
    if cls.intent == "out_of_office":
        until = cls.date or add_days(as_of, 3)
        return Decision("hold", f"contact out of office until {until}", "R8", stage, hold_until=until)
    if stage == 4:
        return Decision("escalate", f"{overdue} days overdue; collections decision belongs to a person", "R9", stage, owner="ar_manager")
    last = max((d for c, d in recent_outbound if c == cust.id and days_between(as_of, d) < cooldown_days), default=None)
    if last:
        return Decision("hold", f"customer was contacted on {last}; cooldown is {cooldown_days} days", "R10", stage, hold_until=add_days(last, cooldown_days))
    kind = "extension_offer" if cls.intent == "extension_request" else "reminder"
    return Decision("draft", f"stage {stage} {kind}, {overdue} days overdue", "R11", stage, extra={"kind": kind, "days_overdue": overdue})


def required_role(inv: Invoice, cust: Customer, dec: Decision) -> str:
    """Every draft needs a person. These need a manager."""
    kind = dec.extra.get("kind", "reminder")
    if inv.amount_cents >= HIGH_VALUE_CENTS or dec.stage >= 3 or kind == "extension_offer" or (cust.tier == "enterprise" and dec.stage >= 2):
        return "ar_manager"
    return "ar_clerk"
