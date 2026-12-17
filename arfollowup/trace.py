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


def explain(spans: list[dict]) -> list[str]:
    """One plain-English line per decision, in order, built only from the recorded spans."""
    lines = []
    for s in spans:
        a = s["attrs"]
        n = s["name"]
        if n == "classify_reply":
            lines.append(f"Read the customer's reply as '{a.get('intent')}' (confidence {a.get('confidence')}), evidence: {a.get('evidence') or 'none'}.")
        elif n == "classify_earlier_reply":
            lines.append(f"Also read an earlier message from this customer: '{a.get('intent')}' (confidence {a.get('confidence')}).")
        elif n == "no_reply_on_file":
            lines.append("No customer reply on file, so nothing to classify.")
        elif n == "policy_decision":
            lines.append(f"Policy {a.get('rule')} chose '{a.get('action')}': {a.get('reason')}.")
        elif n == "write_draft":
            lines.append(f"Drafted a {a.get('kind')} (stage {a.get('stage')}){' after reviewer feedback' if a.get('retry') else ''}.")
        elif n == "review_draft":
            lines.append("Reviewer passed the draft." if a.get("ok") else f"Reviewer rejected the draft: {', '.join(a.get('problems', []))}.")
        elif n == "await_approval":
            lines.append(f"Paused for a person: needs the {a.get('required_role')} role.")
        elif n == "approval":
            lines.append(f"{a.get('approver')} ({a.get('role')}) decided '{a.get('decision')}'{': ' + a['note'] if a.get('note') else ''}.")
        elif n == "send_gate":
            lines.append(f"Send gate: {a.get('result')}.")
        elif n == "send":
            lines.append(f"Sent via the mail gateway as {a.get('gateway_id')} (key {str(a.get('key'))[:10]}…).")
        elif n == "send_recovered":
            lines.append(f"Found the message already delivered under the same key ({a.get('gateway_id')}); marked sent without sending again.")
        elif n == "invalidate_approval":
            lines.append(f"Approval invalidated: {a.get('why')}. The item goes back through classification.")
    return lines


def to_eval_case(item: dict, spans: list[dict], reply_text: str, expected_intent: str, note: str, case_id: str) -> dict:
    """Trace -> regression case. The expected label is a human's; the input comes from the trace's item."""
    got = next((s["attrs"] for s in spans if s["name"] == "classify_reply"), {})
    return {"id": case_id, "text": reply_text, "expected": expected_intent, "observed": got.get("intent"),
            "source": {"item": item["id"], "prompt": got.get("prompt"), "model": got.get("model")}, "note": note}
