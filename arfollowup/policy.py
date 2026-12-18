"""What code decides. The model only reads replies and writes words; every send/hold/escalate
decision, every approval requirement and every amount comes from this file."""
from __future__ import annotations

from . import AS_OF
from .schema import Classification, Customer, Decision, Invoice
from .util import add_days, days_between

HIGH_VALUE_CENTS = 1_000_000  # $10,000
MIN_CONFIDENCE = 0.80
MIN_NONE_CONFIDENCE = 0.50  # "the reply says nothing that matters" needs less certainty than a claim, but not none
KNOWN_INTENTS = {"paid_claim", "promise_to_pay", "dispute", "extension_request", "out_of_office", "legal_threat", "stop_contact", "wrong_recipient",
                 "billing_issue", "none"}
COOLDOWN_DAYS = 3
COLLECTIONS_DAYS = 45
FAR_DATE_DAYS = 180  # a promised date further out than this goes to a person
POLICY_VERSION = "2026-12-18.2"
# A signal on any invoice holds the customer's other invoices until a person resolves it.
CUSTOMER_HOLD_INTENTS = {"dispute": "dispute", "legal_threat": "legal", "paid_claim": "payment-verification", "stop_contact": "stop-contact",
                         "wrong_recipient": "wrong-recipient"}
RELEASE = {
    "dispute": "a person resolves the dispute and records it",
    "legal_threat": "a manager clears the account after legal review",
    "stop_contact": "a manager confirms the customer may be contacted again",
    "wrong_recipient": "a clerk finds the right billing contact and records it",
    "paid_claim": "cash application finds the payment or a person records that none arrived",
    "billing_issue": "billing fixes the purchase order, then a person records it",
}
OWNER = {"dispute": "ar_manager", "legal_threat": "ar_manager", "stop_contact": "ar_manager", "wrong_recipient": "ar_clerk",
         "paid_claim": "cash_application", "billing_issue": "billing"}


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


def signals(c: Classification) -> list[str]:
    return [c.intent, *c.also]


def customer_flag(sibling_cls: dict[str, Classification], own_invoice: str, resolved: frozenset[str] = frozenset()) -> tuple[str, str, Classification] | None:
    """A dispute, legal threat, stop request, wrong-contact notice or payment claim on ANY invoice of a customer holds the others,
    however sure the read was: holding a chase is the cheap mistake, chasing a disputing customer is the expensive one."""
    for inv_id, c in sorted(sibling_cls.items()):
        if inv_id.split("#")[0] == own_invoice or (c.message and c.message in resolved):
            continue
        for sig in signals(c):
            if sig in CUSTOMER_HOLD_INTENTS:
                return CUSTOMER_HOLD_INTENTS[sig], inv_id.split("#")[0], c
    return None


def _why(c: Classification, scope: str, sig: str) -> dict:
    return {"source": c.message, "received": c.received, "signal": sig, "scope": scope, "release": RELEASE.get(sig, "a person decides")}


def decide(inv: Invoice, cust: Customer, cls: Classification, sibling_cls: dict[str, Classification],
           recent_outbound: list[tuple[str, str]], as_of: str = AS_OF, history: list[Classification] | None = None,
           cooldown_days: int = COOLDOWN_DAYS, in_flight: bool = False, resolved: frozenset[str] = frozenset()) -> Decision:
    """Order matters: eligibility, then anything that stops contact, then promises and holds, then timing, then the draft."""
    overdue = days_between(as_of, inv.due)
    if inv.status != "open":
        return Decision("skip", f"invoice is {inv.status}", "R0")
    if inv.amount_cents == 0:
        return Decision("skip", "balance is zero; nothing to collect", "R0b")
    if inv.amount_cents < 0:
        return Decision("skip", "credit balance; nothing to collect", "R0c")
    if overdue < 1:
        return Decision("skip", "due today, not overdue yet" if overdue == 0 else "not overdue yet", "R1")
    stage = stage_for(overdue)
    if inv.currency != "USD":
        return Decision("escalate", f"{inv.currency} invoice; amounts and thresholds here are USD only", "R12", stage, owner="ar_clerk")
    reads = [*(history or []), cls]  # every message on this invoice or account, oldest first; the newest is last
    for c in reads:
        if c.message and c.message in resolved:
            continue
        if c.intent not in KNOWN_INTENTS:
            return Decision("escalate", f"reply read as an unknown label '{c.intent}'", "R2", stage, owner="ar_clerk")
        floor = MIN_NONE_CONFIDENCE if c.intent == "none" else MIN_CONFIDENCE
        if c.confidence < floor:
            note = f" ({c.date_note})" if c.date_note else ""
            return Decision("escalate", f"reply read as '{c.intent}' at {c.confidence:.2f}, below {floor:.2f}{note}", "R2", stage, owner="ar_clerk",
                            extra={"source": c.message})
    active = [(c, c is cls) for c in reads if not (c.message and c.message in resolved)]
    # 1. anything that stops contact, in order of severity. An earlier message counts until a person resolves it.
    for sig, rule, why in [("legal_threat", "R3", "customer mentions an attorney; no further contact until a person decides"),
                           ("stop_contact", "R3s", "customer asked us to stop contacting them; no further contact until a manager decides"),
                           ("dispute", "R4", "customer disputes the invoice; route to the account owner"),
                           ("wrong_recipient", "R13", "customer says this is the wrong contact; find the right billing contact first"),
                           ("paid_claim", "R5", "customer says it paid, ledger shows open; cash application checks before anyone chases"),
                           ("billing_issue", "R14", "customer cannot pay until billing fixes a purchase-order problem")]:
        for c, current in active:
            if sig in signals(c):
                scope = "account" if sig in ("legal_threat", "stop_contact", "wrong_recipient") else "invoice"
                if not current:
                    rule, why = (rule + "b" if rule in ("R3", "R4") else rule), "an earlier message from this customer: " + why
                    if sig == "dispute":
                        rule, why = "R3b", "an earlier message from this customer disputed the invoice or mentioned an attorney; a person confirms it is resolved"
                    elif sig == "legal_threat":
                        rule = "R3b"
                return Decision("escalate", why, rule, stage, owner=OWNER[sig], extra=_why(c, scope, sig))
    flag = customer_flag(sibling_cls, inv.id, resolved)
    if flag:
        return Decision("hold", f"another invoice for this customer is flagged ({flag[0]} on {flag[1]})", f"R6:{flag[0]}", stage, owner="ar_clerk",
                        extra=_why(flag[2], "account", next(x for x in signals(flag[2]) if x in CUSTOMER_HOLD_INTENTS)))
    # A promise and an absence can overlap, within a reply or across successive messages.
    # Preserve each expiry and use the latest restriction that still prevents follow-up.
    holds = []
    for c, _ in active:
        if "promise_to_pay" in signals(c):
            promised = c.date_for("promise_to_pay")
            if not promised:
                return Decision("escalate", "payment commitment needs a confirmed date", "R7c", stage, owner="ar_clerk",
                                extra=_why(c, "invoice", "promise_to_pay"))
            if days_between(promised, as_of) > FAR_DATE_DAYS:
                return Decision("escalate", f"customer promised payment by {promised}, more than {FAR_DATE_DAYS} days out; a person reviews", "R7b", stage,
                                owner="ar_manager", extra=_why(c, "invoice", "promise_to_pay"))
            if promised >= as_of:
                until = add_days(promised, 1)
                holds.append(Decision("hold", f"customer promised payment by {promised}", "R7", stage, hold_until=until,
                                      extra={**_why(c, "invoice", "promise_to_pay"), "release": f"{until}, or sooner if payment posts"}))
        if "out_of_office" in signals(c):
            until = c.date_for("out_of_office") or add_days(c.received or as_of, 3)
            if as_of < until:
                holds.append(Decision("hold", f"contact out of office until {until}", "R8", stage, hold_until=until,
                                      extra={**_why(c, "account", "out_of_office"), "release": f"{until}, then reassess contact eligibility"}))
    if holds:
        return max(holds, key=lambda hold: hold.hold_until)
    if stage == 4:
        return Decision("escalate", f"{overdue} days overdue; collections decision belongs to a person", "R9", stage, owner="ar_manager")
    last = max((d for c, d in recent_outbound if c == cust.id and days_between(as_of, d) < cooldown_days), default=None)
    if last:
        return Decision("hold", f"customer was contacted on {last}; cooldown is {cooldown_days} days", "R10", stage, hold_until=add_days(last, cooldown_days),
                        extra={"scope": "account", "release": f"{add_days(last, cooldown_days)}"})
    if in_flight:
        return Decision("hold", "a message to this customer is in flight and its outcome is not confirmed yet", "R10b", stage, owner="ar_clerk",
                        extra={"scope": "account", "release": "the delivery is confirmed or reconciled"})
    ext = any("extension_request" in signals(c) for c, _ in active)  # stays open until a person resolves it
    kind = "extension_offer" if ext else "reminder"
    return Decision("draft", f"stage {stage} {kind}, {overdue} days overdue", "R11", stage, extra={"kind": kind, "days_overdue": overdue})


def required_role(inv: Invoice, cust: Customer, dec: Decision) -> str:
    """Every draft needs a person. These need a manager."""
    kind = dec.extra.get("kind", "reminder")
    if inv.amount_cents >= HIGH_VALUE_CENTS or dec.stage >= 3 or kind == "extension_offer" or (cust.tier == "enterprise" and dec.stage >= 2):
        return "ar_manager"
    return "ar_clerk"
