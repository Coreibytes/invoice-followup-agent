"""Three small agents and the rules for when one hands to another:
classifier reads a reply -> (code decides) -> drafter writes -> reviewer checks -> a person approves."""
from __future__ import annotations

import re

from .models import Model
from .trace import Tracer
from .schema import Classification
from .util import money

FORBIDDEN = re.compile(r"\b(attorney|lawyer|lawsuit|sue|legal action|collections agency|credit report)\b", re.I)


class ClassifierAgent:
    def __init__(self, model: Model, prompt: str = "v2"):
        self.model, self.prompt = model, prompt

    def run(self, text: str, tr: Tracer) -> Classification:
        with tr.span("classify_reply", "model", prompt=self.prompt, model=self.model.name, input=text) as s:
            c = self.model.classify(text, self.prompt)
            s.set(intent=c.intent, confidence=c.confidence, date=c.date, evidence=c.evidence)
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
            body, problems = draft["body"], []
            if ctx["invoice_id"] not in body:
                problems.append("missing invoice id")
            if money(ctx["amount_cents"]) not in body:
                problems.append("amount does not match the ledger")
            if ctx["due"] not in body:
                problems.append("missing due date")
            if FORBIDDEN.search(body) and ctx["stage"] < 4:
                problems.append("threatening or legal language")
            if ctx["stage"] < 3 and "final notice" in body.lower():
                problems.append("tone too strong for this stage")
            if any(n in body for n in self.others if n != ctx["customer_name"]):
                problems.append("mentions another customer")
            if re.search(r"\b\d{8,}\b", body):
                problems.append("contains an account number")
            if not (80 <= len(body) <= 1200):
                problems.append("length out of range")
            res = {"ok": not problems, "problems": problems}
            s.set(**res)
            return res
