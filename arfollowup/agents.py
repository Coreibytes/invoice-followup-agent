"""Three small agents and the rules for when one hands to another:
classifier reads a reply -> (code decides) -> drafter writes -> reviewer checks -> a person approves."""
from __future__ import annotations

import inspect
import re

from .models import Model
from .trace import Tracer
from .schema import Classification
from .util import money

# Wording that would promise terms nobody approved. Payment terms come from the extension offer, never from free text.
TERMS = re.compile(r"\b(extend(?:ed|ing|s)?|extension|waive[sd]?|waiver|discount(?:ed)?|payment plan|instal+ments?|grace period|late fees? (?:removed|waived)|"
                   r"no late fee|additional \d+ days|\d+ more days|new due date|reduced? (?:the )?(?:amount|balance))\b", re.I)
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
            s.set(intent=c.intent, confidence=c.confidence, date=c.date, evidence=c.evidence, also=c.also, date_note=c.date_note)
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
            if ctx["kind"] != "extension_offer" and TERMS.search(text):
                problems.append("promises payment terms; only the extension offer, approved by a manager, may do that")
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
