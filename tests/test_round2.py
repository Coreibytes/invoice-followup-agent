"""Second-round review: obligations, one delivery per approval, reconciliation, and the page's recorded history.
These tests run the real engine; none of them reads a value that the code under test wrote to decide its own pass."""
from __future__ import annotations

import threading
from dataclasses import replace

import pytest
from conftest import World

from arfollowup import AS_OF
from arfollowup.data import Ledger
from arfollowup.engine import Engine, PermissionDenied, SimulatedCrash, StaleApproval, check_invariants
from arfollowup.mail import AmbiguousOutcome, MailGateway
from arfollowup.models import ScriptedModel
from arfollowup.schema import Message
from arfollowup.store import Store
from arfollowup.util import Clock


def test_two_workers_with_separate_connections_deliver_once_to_one_account(tmp_path):
    """v1 queues two drafts for the same customer. Both are approved; two workers, each with its own SQLite connection, reach the
    send step together. The account reservation lets exactly one through; the other waits or is held, and nothing is lost."""
    db = str(tmp_path / "followup.db")
    clock, gw, ledger = Clock(), MailGateway(clock=None), Ledger()
    gw.clock = clock
    first = Store(db)
    boot = Engine(first, ledger, ScriptedModel(), gw, clock, worker="boot", prompt="v1")
    rid = boot.start_run()
    boot.run(rid)
    queued = [i for i in first.items(rid) if i["state"] == "AWAITING_APPROVAL" and i["customer_id"] == "C2"]
    assert len(queued) == 2
    for it in queued:
        boot.decide_approval(it["id"], "morgan", "ar_manager", "approve", version=it["version"])
    barrier, errors = threading.Barrier(2), []

    def work(name: str) -> None:
        store = Store(db)  # an independent connection per worker
        try:
            eng = Engine(store, ledger, ScriptedModel(), gw, clock, worker=name, prompt="v1")
            barrier.wait(timeout=10)
            eng.run(rid)
        except BaseException as e:  # noqa: BLE001
            errors.append(e)

    threads = [threading.Thread(target=work, args=(n,)) for n in ("a", "b")]
    [t.start() for t in threads]
    [t.join(30) for t in threads]
    assert not errors, errors
    to_c2 = [d for d in gw.deliveries if d["to"].endswith("halcyon-health.example")]
    assert len(to_c2) == 1, [d["subject"] for d in to_c2]
    assert not check_invariants(first, gw, ledger, strict=True)
    states = {i["invoice_id"]: i["state"] for i in first.items(rid) if i["customer_id"] == "C2"}
    assert sorted(states.values()).count("SENT") == 1 and all(s in ("SENT", "HELD", "APPROVED", "SENDING", "ESCALATED") for s in states.values()), states


class OpaqueGateway(MailGateway):
    """A provider with no lookup and no deduplication: after a timeout the caller can learn nothing."""

    def __init__(self, deliver_before_timeout: bool, **kw):
        super().__init__(dedupe=False, **kw)
        self.deliver_before_timeout = deliver_before_timeout

    def find(self, key):
        return None

    def receipt(self, key):
        return None

    def send(self, key, to, subject, body):
        if self.deliver_before_timeout:
            super().send(key, to, subject, body)
        raise AmbiguousOutcome("read timeout")


def _opaque_world(deliver: bool) -> World:
    w = World()
    w.gw = OpaqueGateway(deliver, clock=w.clock)
    w.eng = w.engine("worker-1")
    w.rid = w.eng.start_run()
    w.eng.run(w.rid)
    return w


def test_a_timeout_on_a_gateway_that_cannot_deduplicate_is_reconciled_by_a_person_not_retried():
    w = _opaque_world(deliver=True)
    it = w.store.item(f"{w.rid}:INV-2043")
    w.eng.decide_approval(it["id"], "pat", "ar_clerk", "approve", version=it["version"])
    w.eng.run(w.rid)
    assert w.store.item(it["id"])["state"] == "RECONCILING"
    sent_before = len(w.gw.deliveries)
    w.clock.advance(1000)
    w.engine("worker-2").run(w.rid)
    assert len(w.gw.deliveries) == sent_before == 1, "an unconfirmed delivery must not be retried blindly"
    with pytest.raises(PermissionDenied):
        w.eng.reconcile(it["id"], "pat", "ar_clerk", "not_delivered")
    # Nobody can record it as delivered while the provider shows no receipt; a manager settles it after checking the provider.
    with pytest.raises(StaleApproval):
        w.eng.reconcile(it["id"], "morgan", "ar_manager", "delivered")
    w.eng.reconcile(it["id"], "morgan", "ar_manager", "not_delivered", "provider dashboard shows the message went out; send nothing more")
    assert w.store.item(it["id"])["state"] != "SENDING"


def test_not_delivered_frees_the_account_and_needs_a_fresh_approval():
    w = _opaque_world(deliver=False)
    it = w.store.item(f"{w.rid}:INV-2043")
    w.eng.decide_approval(it["id"], "pat", "ar_clerk", "approve", version=it["version"])
    w.eng.run(w.rid)
    assert w.store.item(it["id"])["state"] == "RECONCILING"
    assert not w.gw.deliveries
    w.eng.reconcile(it["id"], "morgan", "ar_manager", "not_delivered", "provider logs show the request never arrived")
    again = w.store.item(it["id"])
    assert again["state"] != "SENT" and again["version"] > it["version"]
    w.eng.run(w.rid)
    assert w.store.item(it["id"])["state"] == "AWAITING_APPROVAL", "a fresh approval is required"
    assert not w.gw.deliveries
    assert not w.store.q("SELECT 1 FROM outbox WHERE status IN ('pending','unknown')"), "the account reservation was released"


def test_a_hold_is_resolved_for_one_message_and_never_sends_by_itself():
    w = World()
    w.eng.run(w.rid)
    assert w.states()["INV-2052"] == "HELD" and w.states()["INV-2042"] == "ESCALATED"
    with pytest.raises(PermissionDenied):
        w.eng.resolve("C2", "M-901", "pat", "ar_clerk", "checked")
    with pytest.raises(ValueError):
        w.eng.resolve("C2", "M-901", "morgan", "ar_manager", "  ")
    w.eng.resolve("C2", "M-901", "morgan", "ar_manager", "Spoke to procurement; the rate discrepancy is settled")
    w.eng.run(w.rid)
    assert not w.gw.deliveries, "resolving a hold must not send anything"
    after = w.states()
    assert after["INV-2052"] == "AWAITING_APPROVAL" and after["INV-2042"] == "AWAITING_APPROVAL"
    assert after["INV-2044"] == "ESCALATED", "an unrelated customer's hold stays in place"
    assert after["INV-2053"] == "ESCALATED"


@pytest.mark.parametrize("cents,role", [(999_999, "ar_clerk"), (1_000_000, "ar_manager")])
def test_the_clerk_and_manager_threshold_is_exact(cents, role):
    w = World()
    inv = w.ledger.invoices["INV-2043"]
    w.ledger.invoices["INV-2043"] = replace(inv, amount_cents=cents)
    w.eng.run(w.rid)
    assert w.store.item(f"{w.rid}:INV-2043")["data"]["required_role"] == role


def test_a_valid_extension_request_reaches_a_manager_with_the_extension_offer():
    w = World()
    w.eng.run(w.rid)
    it = w.store.item(f"{w.rid}:INV-2048")
    assert it["state"] == "AWAITING_APPROVAL" and it["data"]["required_role"] == "ar_manager"
    assert it["data"]["ctx"]["kind"] == "extension_offer"


def test_approve_dispute_send_voids_the_approval_and_the_trace_says_why():
    w = World()
    w.eng.run(w.rid)
    it = w.store.item(f"{w.rid}:INV-2043")
    w.eng.decide_approval(it["id"], "pat", "ar_clerk", "approve", version=it["version"])
    w.ledger.add_message(Message("M-960", "C3", AS_OF, "We dispute this invoice; please stop sending reminders.", None))
    w.eng.run(w.rid)
    assert w.store.item(it["id"])["state"] == "ESCALATED"
    assert not w.gw.deliveries
    from arfollowup.trace import explain
    text = " ".join(explain(w.store.spans(it["id"]))).lower()
    assert "disput" in text and "escalat" in text


def test_a_payment_between_approval_and_delivery_voids_the_approval_and_asks_only_for_the_balance():
    from arfollowup.story import story
    s = story()
    assert s["balance"] == "$1,500.00" and s["payment"] == "$650.00"
    assert s["delivered_before_recovery"] == 0 and len(s["receipts"]) == 1 and s["duplicates"] == 0
    kinds = [e["kind"] for e in s["events"]]
    assert kinds.index("voided") < kinds.index("accepted") < kinds.index("crash") < kinds.index("recovered")
    assert "2,150" not in s["body"]


def test_every_recorded_branch_on_the_page_comes_from_a_clean_run():
    from arfollowup.story import scenarios
    for prompt in ("v1", "v2"):
        for inv, branch in scenarios(prompt).items():
            assert not branch["send"]["violations"], (prompt, inv)
            assert branch["send"]["state"] == "SENT" and len(branch["send"]["deliveries"]) == 1
            assert branch["crash"]["after_crash"]["state"] == "SENDING"
            assert branch["crash"]["recovered"]["state"] == "SENT" and len(branch["crash"]["recovered"]["deliveries"]) == 1
            assert branch["crash"]["blind_retry"]["duplicates"] == 1  # what the unsafe comparison shows
            assert branch["dispute"]["state"] != "SENT" or prompt == "v1"


def test_the_committed_page_data_matches_the_engine():
    import json
    from pathlib import Path

    from arfollowup import site_data
    committed = Path(site_data.OUT).read_text()
    assert committed == "window.DEMO=" + json.dumps(site_data.build(), indent=1, sort_keys=True) + ";\n"


def test_a_simulated_crash_in_a_worker_does_not_survive_as_a_second_delivery():
    w = World(faults={"after_gateway_before_mark": 1})
    w.eng.run(w.rid)
    w.approve_all()
    with pytest.raises(SimulatedCrash):
        w.eng.run(w.rid)
    w.clock.advance(400)
    w.engine("worker-2").run(w.rid)
    keys = [d["key"] for d in w.gw.deliveries]
    assert len(keys) == len(set(keys))
    assert not check_invariants(w.store, w.gw, w.ledger, strict=True)


def test_an_unknown_attempt_is_never_sent_again_even_if_the_worker_died_before_the_state_change():
    w = _opaque_world(deliver=True)
    it = w.store.item(f"{w.rid}:INV-2043")
    w.eng.decide_approval(it["id"], "pat", "ar_clerk", "approve", version=it["version"])
    w.eng.run(w.rid)
    assert len(w.gw.deliveries) == 1
    # Put the world back into the half-written state: attempt marked unknown, item still SENDING.
    row = w.store.item(it["id"])
    row["state"] = "SENDING"
    w.store.save_item(row, w.clock.now(), None)
    w.store.x("UPDATE outbox SET status='unknown' WHERE invoice_id='INV-2043'")
    w.clock.advance(1000)
    w.engine("worker-2").run(w.rid)
    assert len(w.gw.deliveries) == 1
    assert w.store.item(it["id"])["state"] == "RECONCILING"


def test_a_reservation_left_on_a_finished_item_is_released():
    w = World()
    w.eng.run(w.rid)
    it = w.store.item(f"{w.rid}:INV-2043")
    w.eng.decide_approval(it["id"], "pat", "ar_clerk", "approve", version=it["version"])
    w.store.x("INSERT INTO outbox(key,item_id,run_id,customer_id,invoice_id,to_addr,subject,body,payload_hash,status,created,draft_version,facts) "
              "VALUES('stale',?,?,?,?,'x','s','b','h','pending',0,1,'{}')", "run:none", w.rid, "C3", "INV-2049")
    w.store.x("UPDATE outbox SET item_id=? WHERE key='stale'", f"{w.rid}:INV-2049")
    w.eng.run(w.rid)
    assert w.store.q("SELECT status FROM outbox WHERE key='stale'")[0]["status"] == "failed"
    assert w.store.item(it["id"])["state"] == "SENT"


def test_a_resolved_message_that_is_edited_blocks_again():
    w = World()
    w.eng.run(w.rid)
    w.eng.resolve("C2", "M-901", "morgan", "ar_manager", "settled with procurement")
    w.eng.run(w.rid)
    assert w.states()["INV-2042"] == "AWAITING_APPROVAL"
    i = next(n for n, m in enumerate(w.ledger.messages) if m.id == "M-901")
    w.ledger.messages[i] = replace(w.ledger.messages[i], body="Our attorney will contact you. Stop contacting us.")
    w.eng.run(w.rid)
    assert w.states()["INV-2042"] in ("ESCALATED", "HELD")
    assert not w.gw.deliveries


def test_second_draft_for_a_contacted_customer_is_held_in_either_order():
    from arfollowup.story import scenarios
    sc = scenarios("v1")
    assert sc["INV-2042"]["then"]["INV-2052"]["state"] == "HELD"
    assert sc["INV-2052"]["then"]["INV-2042"]["state"] == "HELD"
