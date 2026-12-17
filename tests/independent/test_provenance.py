"""Check both turns in one conversation and one degraded provider contract.

The last case is a proposed fail-closed policy only for a provider that cannot
deduplicate retries and cannot immediately report a timeout's outcome.
"""
from conftest import World

from arfollowup.schema import Message
from arfollowup.trace import to_eval_case


def _two_turns():
    w = World()
    item = f"{w.rid}:INV-2043"
    earlier = "Thank you."
    later = "I dispute this invoice."
    w.ledger.add_message(Message("M-1", "C3", "2026-12-16", earlier, "INV-2043"))
    w.eng.run(w.rid)
    w.eng.decide_approval(item, "pat", "ar_clerk", "approve", version=1)
    w.ledger.add_message(Message("M-2", "C3", "2026-12-17", later, "INV-2043"))
    w.eng.run(w.rid)
    assert w.store.item(item)["state"] == "ESCALATED"
    assert not w.gw.deliveries
    return w.store.item(item), w.store.spans(item), earlier, later


def test_export_dispute_uses_observation_for_selected_reply():
    item, spans, _, latest = _two_turns()
    exported = to_eval_case(item, spans, latest, "dispute", "Second reply", "EX-2")
    assert exported["text"] == latest
    assert exported["observed"] == "dispute", "The later dispute was classified correctly but exported with the first reply's label."


def test_export_preserves_earlier_observation_after_reclassification():
    item, spans, earlier, _ = _two_turns()
    exported = to_eval_case(item, spans, earlier, "none", "First reply", "EX-1")
    assert exported["text"] == earlier
    assert exported["observed"] == "none", "Selecting only the last span corrupts intentional export of an earlier reply."


def test_ambiguous_timeout_does_not_retry_without_provider_deduplication():
    # A timeout after acceptance can precede visibility of the provider receipt.
    # A provider that cannot deduplicate must be refused or left for reconciliation.
    w = World(gw={"dedupe": False, "faults": ["timeout_after_deliver"]})
    w.gw.find = lambda key: None
    w.eng.run(w.rid)
    item = f"{w.rid}:INV-2043"
    w.eng.decide_approval(item, "pat", "ar_clerk", "approve", version=1)
    w.eng.run(w.rid)
    assert len(w.gw.deliveries) <= 1, "Blind retry caused duplicate acceptance when receipt lookup lagged."
    assert w.store.item(item)["state"] != "SENT", "Unconfirmed delivery must remain explicitly unresolved."
