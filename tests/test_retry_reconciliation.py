"""The outcome of a provider call belongs to the original approved payload."""
from contextlib import closing
from dataclasses import replace

import pytest
from conftest import World

from arfollowup.engine import SimulatedCrash, StaleApproval, check_invariants
from arfollowup.mail import ReceiptGateway
from arfollowup.util import FIXTURE_NOON


def _approved(w):
    w.eng.run(w.rid)
    item = f"{w.rid}:INV-2043"
    w.eng.decide_approval(item, "pat", "ar_clerk", "approve", version=1)
    return item


def test_partial_payment_during_timeout_keeps_original_receipt_and_blocks_other_runs(monkeypatch):
    w = World(gw={"faults": ["timeout_after_deliver"]})
    item = _approved(w)

    def payment(_delay):
        w.ledger.invoices["INV-2043"] = replace(w.ledger.invoices["INV-2043"], amount_cents=150_000)

    w.eng.sleep = payment
    with monkeypatch.context() as delayed:
        delayed.setattr(w.gw, "find", lambda _key: None)
        delayed.setattr(w.gw, "receipt", lambda _key: None)
        w.eng.run(w.rid)
        assert w.ledger.invoices["INV-2043"].amount_cents == 150_000
        assert w.store.item(item)["state"] == "RECONCILING"
        assert len(w.gw.deliveries) == 1
        rerun = w.eng.start_run("manual")
        w.eng.run(rerun)
        assert w.store.item(f"{rerun}:INV-2043")["state"] == "HELD"

    w.engine("replacement").run(w.rid)
    assert w.store.item(item)["state"] == "SENT"
    assert len(w.gw.deliveries) == 1
    assert "$2,150.00" in w.gw.deliveries[0]["body"]
    assert not check_invariants(w.store, w.gw, w.ledger, strict=True)


def test_crash_before_acknowledgement_never_redispatches_when_lookup_lags(monkeypatch):
    w = World(gw={"dedupe": False}, faults={"after_gateway_before_mark": 1})
    item = _approved(w)
    with pytest.raises(SimulatedCrash):
        w.eng.run(w.rid)
    w.clock.advance(301)
    with monkeypatch.context() as delayed:
        delayed.setattr(w.gw, "find", lambda _key: None)
        w.engine("replacement").run(w.rid)
        assert len(w.gw.deliveries) == 1
        assert w.store.item(item)["state"] == "RECONCILING"
        with pytest.raises(StaleApproval):
            w.eng.reconcile(item, "manager", "ar_manager", "not_delivered", "Lookup was empty.")
    w.eng.run(w.rid)
    assert w.store.item(item)["state"] == "SENT"
    assert len(w.gw.deliveries) == 1


@pytest.mark.parametrize("field", ["key", "id", "payload_hash", "to", "subject", "body"])
def test_automatic_and_manual_reconciliation_require_a_matching_receipt(monkeypatch, field):
    w = World()
    item = _approved(w)
    lookup = w.gw.receipt
    with monkeypatch.context() as mismatch:
        mismatch.setattr(w.gw, "receipt", lambda k: {**lookup(k), field: "other"})
        w.eng.run(w.rid)
        assert w.store.item(item)["state"] == "RECONCILING"
        with pytest.raises(StaleApproval):
            w.eng.reconcile(item, "manager", "ar_manager", "delivered")
    with pytest.raises(ValueError, match="verified"):
        w.eng.reconcile(item, "manager", "ar_manager", "delivered", " ")
    assert w.store.item(item)["state"] == "RECONCILING"
    w.eng.reconcile(item, "manager", "ar_manager", "delivered", "Compared the provider receipt to the approved message.")
    assert w.store.item(item)["state"] == "SENT"
    assert len(w.gw.deliveries) == 1
    assert not check_invariants(w.store, w.gw, w.ledger, strict=True)


def test_strict_invariants_detect_substituted_receipt():
    w = World()
    _approved(w)
    w.eng.run(w.rid)
    w.store.x("UPDATE outbox SET gateway_id='another-receipt'")
    assert any("receipt id mismatch" in err for err in check_invariants(w.store, w.gw, w.ledger, strict=True))


def test_shared_business_clock_does_not_rewind_after_worker_restart(tmp_path, monkeypatch):
    epoch = 2_000_000_000
    path = str(tmp_path / "receipts.db")
    monkeypatch.setattr("arfollowup.mail.time.time", lambda: epoch)
    with closing(ReceiptGateway(path)) as gateway:
        assert gateway.clock.now() == FIXTURE_NOON
    epoch += 4 * 86400
    with closing(ReceiptGateway(path)) as gateway:
        assert gateway.clock.now() == FIXTURE_NOON + 4 * 86400
