"""Tracing: every decision becomes a span, masked at write time, so 'why did the agent do that?'
is a query, not a guess. `to_eval_case` turns a trace of a wrong outcome into a regression case."""
from __future__ import annotations

import json
from contextlib import contextmanager

from .util import Masker


class Span:
    def __init__(self, tracer: Tracer, name: str, kind: str, attrs: dict):
        self.tracer, self.name, self.kind, self.attrs = tracer, name, kind, dict(attrs)
        self.status, self.id, self.parent = "ok", None, None

    def set(self, **kw) -> None:
        self.attrs.update(kw)


class Tracer:
    def __init__(self, store, trace_id: str, masker: Masker, clock):
        self.store, self.trace_id, self.masker, self.clock = store, trace_id, masker, clock
        self.stack: list[int] = []

    @contextmanager
    def span(self, name: str, _kind: str = "step", **attrs):
        s = Span(self, name, _kind, attrs)
        start = self.clock.now()
        parent = self.stack[-1] if self.stack else None
        sid = self.store.span_open(self.trace_id, parent, name, _kind, start)
        self.stack.append(sid)
        try:
            yield s
        except BaseException as e:
            s.status = f"error:{type(e).__name__}"
            raise
        finally:
            self.stack.pop()
            self.store.span_close(sid, self.clock.now(), s.status, json.dumps(self.masker.obj(s.attrs), default=str, sort_keys=True))

    def event(self, name: str, _kind: str = "step", **attrs) -> None:
        with self.span(name, _kind, **attrs):
            pass


RULE_NAMES = {
    "R0": "invoice not open", "R0b": "zero balance", "R0c": "credit balance", "R1": "not overdue yet", "R2": "unsure reading",
    "R3": "legal mention", "R3b": "earlier dispute or legal mention", "R3s": "stop-contact request", "R4": "dispute",
    "R5": "payment claimed", "R6": "related invoice flagged", "R7": "payment promise", "R7b": "promise date far out", "R7c": "unclear promise date",
    "R8": "out of office", "R9": "collections", "R10": "recent contact", "R10b": "delivery in progress", "R11": "prepare for review",
    "R12": "unsupported currency", "R13": "wrong recipient", "R14": "billing issue",
}
ROLE_WORDS = {"ar_clerk": "a clerk or a manager", "ar_manager": "a manager"}


def rule_label(rule: str | None) -> str:
    """'R3s' reads like a typo to a stranger; show 'stop-contact request (R3s)'."""
    base = (rule or "").split(":")[0]
    return f"{RULE_NAMES[base]} ({rule})" if base in RULE_NAMES else str(rule)


def role_word(role: str | None) -> str:
    return {"ar_clerk": "clerk", "ar_manager": "manager"}.get(role or "", str(role))


def explain(spans: list[dict]) -> list[str]:
    """One plain-English line per decision, in order, built only from the recorded spans. A send attempt is reported from its
    own outcome, never as a delivery unless the provider accepted it."""
    lines = []
    for s in spans:
        a = s["attrs"]
        n = s["name"]
        if n == "classify_reply":
            also = f", also {', '.join(a['also'])}" if a.get("also") else ""
            intent = str(a.get("intent")).replace("_", " ")
            lines.append(f"Read the customer's reply as '{intent}'{also} (confidence {a.get('confidence')}), evidence: {a.get('evidence') or 'none'}.")
        elif n == "classify_earlier_reply":
            lines.append(f"Also read an earlier message from this customer: '{a.get('intent')}' (confidence {a.get('confidence')}).")
        elif n == "no_reply_on_file":
            lines.append("No customer reply on file, so nothing to classify.")
        elif n == "policy_decision":
            reason = str(a.get("reason")).replace("extension_offer", "extension offer")
            if a.get("rule") == "R4" and a.get("owner") == "ar_manager":
                reason = reason.replace("account owner", "AR manager")
            label = rule_label(a.get("rule"))
            lines.append(f"{label[:1].upper()}{label[1:]} · {a.get('action')} · {reason}.")
        elif n == "write_draft":
            kind = "an extension offer" if a.get("kind") == "extension_offer" else f"a {a.get('kind')}"
            lines.append(f"Drafted {kind} (stage {a.get('stage')}){' after reviewer feedback' if a.get('retry') else ''}.")
        elif n == "review_draft":
            lines.append("Reviewer passed the draft." if a.get("ok") else f"Reviewer rejected the draft: {', '.join(a.get('problems', []))}.")
        elif n == "await_approval":
            lines.append(f"Paused for a person: {ROLE_WORDS.get(a.get('required_role'), a.get('required_role'))} must approve.")
        elif n == "approval":
            lines.append(f"{a.get('approver')} ({role_word(a.get('role'))}) decided '{a.get('decision')}'{': ' + a['note'] if a.get('note') else ''}.")
        elif n == "send_gate":
            lines.append(f"Send gate: {a.get('result')}.")
        elif n == "reserve_account":
            lines.append(f"Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt {str(a.get('key'))[:8]}…).")
        elif n == "send":
            attempt = a.get("attempt")
            if a.get("outcome") == "accepted" and not s["status"].startswith("error"):
                lines.append(f"Attempt {attempt}: the mail gateway accepted the message as {a.get('gateway_id')}.")
            elif a.get("outcome") == "unknown" or s["status"] == "error:AmbiguousOutcome" or s["status"] == "error:TimeoutAfterDeliver":
                lines.append(f"Attempt {attempt}: the gateway did not answer, so it is not known whether the message was accepted. No blind retry.")
            else:
                lines.append(f"Attempt {attempt} failed at the gateway; nothing was delivered. It will be retried after every send check runs again.")
        elif n == "send_recovered":
            lines.append(f"Recovered: the original delivery ({a.get('gateway_id')}) was found under the same attempt. Marked sent without sending again.")
        elif n == "reconcile":
            lines.append(f"Reconciliation: {a.get('result')}.")
        elif n == "invalidate_approval":
            lines.append(f"Approval invalidated: {a.get('why')}. The item goes back through classification.")
        elif n == "withdraw_draft":
            lines.append(f"Draft withdrawn before review finished: {a.get('why')}.")
        elif n == "resolution":
            lines.append(f"{a.get('resolver')} ({role_word(a.get('role'))}) resolved the hold from {a.get('message')}: {a.get('note') or 'no note'}. Rules run again; nothing is sent automatically.")
    return lines


def to_eval_case(item: dict, spans: list[dict], reply_text: str, expected_intent: str, note: str, case_id: str, message: str | None = None) -> dict:
    """Trace -> regression case for ONE selected reply. The reading comes from the span for that exact message (by id, or by its text),
    never from whichever span happens to be first. Private data is masked; model, prompt and policy version travel with the case."""
    from .policy import POLICY_VERSION
    masked = Masker().text(reply_text)
    reads = [s for s in spans if s["name"] in ("classify_reply", "classify_earlier_reply")]
    if message:
        match = [s for s in reads if s["attrs"].get("message") == message]
    else:
        match = [s for s in reads if s["attrs"].get("input") in (reply_text, masked)]
    if not match:
        raise ValueError("no classification span for the selected reply")
    if len({(s["attrs"].get("intent"), s["attrs"].get("message")) for s in match}) > 1:
        raise ValueError("ambiguous selection: several readings of different messages match; pass the message id")
    got = match[-1]["attrs"]  # the last reading of that exact message (it may have been re-read after an edit)
    return {"id": case_id, "text": masked, "expected": expected_intent, "observed": got.get("intent"),
            "source": {"item": item["id"], "message": got.get("message"), "prompt": got.get("prompt"), "model": got.get("model"),
                       "policy_version": POLICY_VERSION},
            "human_correction": {"from": got.get("intent"), "to": expected_intent} if got.get("intent") != expected_intent else None, "note": note}
