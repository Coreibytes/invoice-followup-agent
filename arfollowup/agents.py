"""Three small agents and the rules for when one hands to another:
classifier reads a reply -> (code decides) -> drafter writes -> reviewer checks -> a person approves."""
from __future__ import annotations

import inspect
import re
from datetime import date

from .models import MONTHS, Model, draft_text
from .trace import Tracer
from .schema import Classification
from .util import money

# The financial copy is rendered from policy and ledger fields. The only optional
# slot is one courtesy line or a validated office closure, for models and people.
COURTESY = re.compile(r"(?:Thanks(?: again)?|Thank you(?: for your time)?|Please (?:include the invoice number|call our office))[.!]", re.I)
OFFICE_CLOSURE = re.compile(r"(?:P\.S\. )?Our office is closed (?:on )?([a-z]+) ([0-9]{1,2})\.", re.I)
MONTH_INDEX = {**MONTHS, **{name[:3]: num for name, num in MONTHS.items()}}


def _approved_copy(subject: str, body: str, ctx: dict) -> bool:
    base = draft_text(ctx)
    if subject != base["subject"] or not body.startswith(base["body"]):
        return False
    suffix = body[len(base["body"]):]
    if not suffix:
        return True
    if not suffix.startswith("\n"):
        return False
    note = suffix[1:]
    if COURTESY.fullmatch(note):
        return True
    closure = OFFICE_CLOSURE.fullmatch(note)
    if not closure:
        return False
    try:
        date(2000, MONTH_INDEX[closure[1].lower()], int(closure[2]))
    except (KeyError, ValueError):
        return False
    return True


FORBIDDEN = re.compile(r"\b(attorney|lawyer|lawsuit|sue|legal action|collections agency|credit report)\b", re.I)


# The demo ledger uses INV-... identifiers, USD values and ISO dates.
INVOICE = re.compile(r"\bINV-[A-Z0-9]+(?:-[A-Z0-9]+)*\b", re.I)
AMOUNT = re.compile(r"(?:\$|\bUSD\s*)\s*[+-]?[\d,]+(?:\.\d+)?", re.I)
ISO_DATE = re.compile(r"\b\d{4}-\d{2}-\d{2}\b")
LINK = re.compile(r"https?://[^\s<>]+", re.I)


class ClassifierAgent:
    def __init__(self, model: Model, prompt: str = "v2"):
        self.model, self.prompt = model, prompt
        # models written before messages carried a date take only (text, prompt)
        self._dated = "received" in inspect.signature(model.classify).parameters

    def run(self, text: str, tr: Tracer, received: str | None = None, message: str | None = None, span: str = "classify_reply") -> Classification:
        with tr.span(span, "model", prompt=self.prompt, model=self.model.name, input=text, message=message, received=received) as s:
            c = self.model.classify(text, self.prompt, received) if self._dated else self.model.classify(text, self.prompt)
            c.message, c.received = message, received
            s.set(intent=c.intent, confidence=c.confidence, date=c.date, evidence=c.evidence, also=c.also, date_note=c.date_note,
                  signal_dates=c.signal_dates)
            return c


class DrafterAgent:
    def __init__(self, model: Model):
        self.model = model

    def run(self, ctx: dict, tr: Tracer, feedback: str | None = None) -> dict:
        with tr.span("write_draft", "model", model=self.model.name, kind=ctx["kind"], stage=ctx["stage"], retry=bool(feedback)) as s:
            d = self.model.draft(ctx, feedback)
            s.set(subject=d["subject"], chars=len(d["body"]))
            return d


class ReviewerAgent:
    """A second pair of eyes that is code, not a model: it checks facts the drafter must not get wrong."""

    def __init__(self, other_customer_names: list[str]):
        self.others = other_customer_names

    def run(self, draft: dict, ctx: dict, tr: Tracer) -> dict:
        with tr.span("review_draft", "agent") as s:
            body, subject, problems = draft["body"], draft["subject"], []
            text = subject + "\n" + body
            if not subject.strip() or "\n" in subject or "\r" in subject:
                problems.append("invalid subject")
            if ctx["invoice_id"] not in body or set(INVOICE.findall(text)) - {ctx["invoice_id"]}:
                problems.append("missing or conflicting invoice id")
            expected = money(ctx["amount_cents"])
            if expected not in body or set(AMOUNT.findall(text)) != {expected}:
                problems.append("amount does not match the ledger")
            dates = {ctx["due"]}
            if ctx["kind"] == "extension_offer":
                dates.add(ctx["extended_due"])
            if set(ISO_DATE.findall(body)) != dates or set(ISO_DATE.findall(subject)) - dates:
                problems.append("missing or conflicting due date")
            if any(link.rstrip(".,)") != f"https://pay.example/{ctx['invoice_id']}" for link in LINK.findall(text)):
                problems.append("unexpected payment link")
            if not _approved_copy(subject, body, ctx):
                problems.append("keep the approved subject and financial wording intact, with at most one courtesy or office-closure line")
            if FORBIDDEN.search(text) and ctx["stage"] < 4:
                problems.append("threatening or legal language")
            if ctx["stage"] < 3 and "final notice" in text.lower():
                problems.append("tone too strong for this stage")
            if any(n.casefold() in text.casefold() for n in self.others if n != ctx["customer_name"]):
                problems.append("mentions another customer")
            if re.search(r"\b\d{8,}\b", text):
                problems.append("contains an account number")
            if not (80 <= len(body) <= 1200):
                problems.append("length out of range")
            res = {"ok": not problems, "problems": problems}
            s.set(**res)
            return res
