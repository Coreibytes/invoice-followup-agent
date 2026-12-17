"""Synthetic workflow tests. Run from tests/ in the patched repository.

These use the included test harness. No keys, real data or outgoing mail.
"""

from conftest import World

from arfollowup.schema import Message
from arfollowup.trace import explain


def test_failed_send_attempts_are_never_explained_as_deliveries():
    w = World(gw={"faults": ["transient"] * 3})
    w.eng.run(w.rid)
    item = f"{w.rid}:INV-2043"
    w.eng.decide_approval(item, "pat", "ar_clerk", "approve", version=1)
    w.eng.run(w.rid)
    assert not w.gw.deliveries
    assert w.store.item(item)["state"] == "APPROVED"
    spans = w.store.spans(item)
    failed = [s for s in spans if s["name"] == "send" and s["status"].startswith("error:")]
    assert len(failed) == 3
    lines = explain(spans)
    assert not any(line.startswith("Sent via") or "as None" in line for line in lines), lines
    assert any("fail" in line.lower() or "retry" in line.lower() for line in lines), lines


def test_fresh_dispute_holds_unreviewed_sibling_as_the_browser_does():
    # Both drafts are initially reviewable in the deliberate v1 baseline.
    # The scripted replay immediately holds 2052 on a late dispute on 2042.
    # Python must withdraw its pending sibling by the next worker pass too.
    w = World(prompt="v1")
    w.eng.run(w.rid)
    disputed, sibling = (f"{w.rid}:INV-{n}" for n in (2042, 2052))
    assert w.store.item(sibling)["state"] == "AWAITING_APPROVAL"
    w.eng.decide_approval(disputed, "morgan", "ar_manager", "approve", version=1)
    w.ledger.add_message(Message("M-999", "C2", "2026-12-17", "I dispute this invoice.", "INV-2042"))
    w.eng.run(w.rid)
    assert not w.gw.deliveries
    assert w.store.item(disputed)["state"] == "ESCALATED"
    assert w.store.item(sibling)["state"] == "HELD", "The website holds INV-2052, the worker still offers it for review."
