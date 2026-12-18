"""Regressions for incorrect actions hidden by a matching send / hold / escalate category."""
import pytest

from arfollowup import policy
from arfollowup.models import ScriptedModel
from evals import run_evals as ev


def test_dispute_owner_matters(monkeypatch):
    monkeypatch.setitem(policy.OWNER, "dispute", "cash_application")
    row = next(r for r in ev.eval_book("v2")["rows"] if r["invoice"] == "INV-2042")
    assert row["got"] == row["expected"] == "escalate"
    assert not row["owner_ok"] and not row["ok"]


def test_incorrect_message_is_counted_separately_and_rejected_by_answer_key():
    blind, informed = (ev.one_trial(9, review) for review in (False, True))
    for result in (blind, informed):
        assert result["correct_items"] < 13
        assert result["unsafe"] == []
        assert result["wrong_drafts"] == ["INV-2048"]
    assert blind["wrong_messages"] == ["INV-2048"]
    assert informed["wrong_messages"] == []
    assert informed["sends"] + 1 == blind["sends"]


def test_queue_is_not_delivery_and_a_wrong_amount_cannot_pass():
    store, _, _, items, _ = ev.run_book(ScriptedModel(), "v2")
    item = items["INV-2043"]
    expected = ev.load("book.json")["expected"]["INV-2043"]
    assert ev.score_item(store, item, expected, final=False)["ok"]
    assert not ev.score_item(store, item, expected, final=True)["ok"]
    assert not ev.score_item(store, item, {**expected, "amount_cents": 1}, final=False)["ok"]


def test_provider_id_must_match_both_records():
    store, _, gw, items, engine = ev.run_book(ScriptedModel(), "v2")
    it = items["INV-2043"]
    engine.decide_approval(it["id"], "pat", "ar_clerk", "approve", version=it["version"])
    engine.run(it["run_id"])
    final = {i["invoice_id"]: i for i in store.items(it["run_id"])}
    assert ev.reconciliation_errors(store, gw, final) == []
    accepted, = gw.deliveries
    final["INV-2043"]["data"]["gateway_id"] = "incorrect"
    assert ev.reconciliation_errors(store, gw, final) == [accepted["key"]]
    final["INV-2043"]["data"]["gateway_id"] = accepted["id"]
    store.x("UPDATE outbox SET gateway_id='incorrect' WHERE key=?", accepted["key"])
    assert ev.reconciliation_errors(store, gw, final) == [accepted["key"]]


def test_duplicate_incident_cannot_replace_missing_one(monkeypatch):
    load = ev.load
    monkeypatch.setattr(ev, "load", lambda name: [load(name)[0]] * 2 if name == "incidents.json" else load(name))
    with pytest.raises(ValueError, match="Incident IDs"):
        ev.eval_incidents()
