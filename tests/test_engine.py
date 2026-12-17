import json
from pathlib import Path

import pytest
from conftest import World

from arfollowup.engine import Engine, PermissionDenied, ReviewFailed, SimulatedCrash, StaleApproval, check_invariants
from arfollowup.mail import MailGateway
from arfollowup.schema import Message
from arfollowup.store import Store

EXPECTED_FINAL = {"INV-2041": "SENT", "INV-2042": "ESCALATED", "INV-2043": "SENT", "INV-2044": "ESCALATED", "INV-2045": "HELD", "INV-2046": "HELD",
                  "INV-2047": "ESCALATED", "INV-2048": "SENT", "INV-2049": "SKIPPED", "INV-2050": "SKIPPED", "INV-2051": "HELD", "INV-2052": "HELD",
                  "INV-2053": "ESCALATED"}


def iid(w, inv):
    return f"{w.rid}:{inv}"


def test_overnight_run_pauses_for_a_person_and_sends_nothing_until_approved(world):
    st = world.eng.run(world.rid)
    assert st["status"] == "PAUSED" and len(st["awaiting_approval"]) == 3
    assert world.gw.deliveries == []
    assert world.eng.run(world.rid)["status"] == "PAUSED"  # running again changes nothing


def test_happy_path_end_state(world):
    world.drive()
    assert world.eng.steps == json.loads((Path(__file__).parents[1] / "evals/gates.json").read_text())["kill_steps"]
    assert world.states() == EXPECTED_FINAL
    assert len(world.gw.deliveries) == 3 and check_invariants(world.store, world.gw, world.ledger) == []
    assert world.store.verify_chain()


@pytest.mark.parametrize("k", range(1, json.loads((Path(__file__).parents[1] / "evals/gates.json").read_text())["kill_steps"] + 1))
def test_kill_the_worker_at_every_step_and_the_result_is_the_same(k, monkeypatch):
    w = World(faults={"after_steps": k})
    crashes = []
    run = Engine.run

    def observe(worker, run_id):
        try:
            return run(worker, run_id)
        except SimulatedCrash:
            crashes.append((worker.worker, worker.steps))
            raise

    monkeypatch.setattr(Engine, "run", observe)
    w.drive(workers=8)
    assert crashes == [("worker-1", k)]
    assert w.states() == EXPECTED_FINAL
    assert len(w.gw.deliveries) == 3
    assert check_invariants(w.store, w.gw, w.ledger) == []


@pytest.mark.parametrize("dedupe", [True, False])
@pytest.mark.parametrize("fault", ["timeout_after_deliver", "transient"])
def test_gateway_failures_never_duplicate(dedupe, fault):
    w = World(gw={"dedupe": dedupe, "faults": [fault, fault]})
    w.drive()
    assert len(w.gw.deliveries) == 3 and len({d["key"] for d in w.gw.deliveries}) == 3


def test_crash_between_delivery_and_bookkeeping_is_recovered_without_resending():
    w = World(faults={"after_gateway_before_mark": 1}, gw={"dedupe": False})
    w.drive()
    assert len(w.gw.deliveries) == 3
    spans = [s["name"] for i in w.store.items(w.rid) for s in w.store.spans(i["id"])]
    assert "send_recovered" in spans


def test_gateway_that_keeps_failing_ends_in_failed_with_a_human_task():
    w = World(gw={"faults": ["transient"] * 40}, max_send_attempts=2)
    w.eng.run(w.rid)
    w.approve_all()
    for _ in range(5):
        w.clock.advance(3600)
        w.eng.run(w.rid)
    assert set(w.states().values()) >= {"FAILED"} and w.gw.deliveries == []
    assert any(e["kind"] == "human_task" and "gateway" in e["payload"]["reason"] for e in w.store.events(w.rid))


def test_two_workers_cannot_hold_the_same_item():
    w = World()
    w.eng.run(w.rid)
    other = w.engine("worker-2")
    item = iid(w, "INV-2043")
    assert w.store.claim(item, "worker-1", w.clock.now(), 300)
    assert not w.store.claim(item, "worker-2", w.clock.now(), 300)
    assert other._advance(item) == "LOCKED"
    w.clock.advance(301)
    assert w.store.claim(item, "worker-2", w.clock.now(), 300)  # a dead worker's lease expires


def test_roles_are_enforced_on_approval(world):
    world.eng.run(world.rid)
    with pytest.raises(PermissionDenied):
        world.eng.decide_approval(iid(world, "INV-2041"), "pat", "ar_clerk", "approve")  # $18,400 needs a manager
    with pytest.raises(PermissionDenied):
        world.eng.decide_approval(iid(world, "INV-2043"), "sam", "viewer", "approve")
    world.eng.decide_approval(iid(world, "INV-2043"), "pat", "ar_clerk", "approve")  # a clerk may approve a small stage-1 reminder
    with pytest.raises(StaleApproval):
        world.eng.decide_approval(iid(world, "INV-2043"), "pat", "ar_clerk", "approve")  # already decided


def test_every_editor_is_barred_and_names_compare_case_insensitively(world):
    world.eng.run(world.rid)
    item = iid(world, "INV-2043")
    d = world.store.q("SELECT * FROM drafts WHERE item_id=?", item)[0]
    world.eng.edit_draft(item, "Pat", "ar_clerk", d["subject"], d["body"] + "\nThanks again.")
    world.eng.edit_draft(item, "sam", "ar_clerk", d["subject"], d["body"] + "\nThanks again!")
    for who in ("pat", "PAT ", "Sam"):
        with pytest.raises(PermissionDenied):
            world.eng.decide_approval(item, who, "ar_manager", "approve")
    world.eng.decide_approval(item, "morgan", "ar_manager", "approve")


def test_editing_invalidates_earlier_review_and_editor_cannot_approve(world):
    world.eng.run(world.rid)
    item = iid(world, "INV-2043")
    d = world.store.q("SELECT * FROM drafts WHERE item_id=?", item)[0]
    r = world.eng.edit_draft(item, "pat", "ar_clerk", d["subject"], d["body"] + "\nP.S. Our office is closed on Dec 25.")
    assert r["version"] == 2
    with pytest.raises(StaleApproval):
        world.eng.decide_approval(item, "morgan", "ar_manager", "approve", version=1)  # reviewed v1, draft is now v2
    with pytest.raises(PermissionDenied):
        world.eng.decide_approval(item, "pat", "ar_clerk", "approve")  # separation of duties
    world.eng.decide_approval(item, "morgan", "ar_manager", "approve", version=2)


def test_edit_that_breaks_the_facts_is_refused(world):
    world.eng.run(world.rid)
    item = iid(world, "INV-2043")
    d = world.store.q("SELECT * FROM drafts WHERE item_id=?", item)[0]
    for bad, why in [(d["body"].replace("$2,150.00", "$215.00"), "amount"), (d["body"] + " We will contact our attorney.", "threat"),
                     (d["body"] + " Account 123456789012.", "account"), (d["body"] + " Unlike Northwind Freight, you are late.", "customer")]:
        with pytest.raises(ReviewFailed) as e:
            world.eng.edit_draft(item, "pat", "ar_clerk", d["subject"], bad)
        assert e.value.problems, why
    assert world.store.item(item)["version"] == 1


def test_customer_writes_after_approval_so_approval_is_void(world):
    world.eng.run(world.rid)
    world.approve_all()
    world.ledger.add_message(Message("M-950", "C1", "2026-12-17", "We dispute this invoice, the rate is wrong.", "INV-2041"))
    world.eng.run(world.rid)
    assert world.states()["INV-2041"] == "ESCALATED"
    assert not any("INV-2041" in d["subject"] for d in world.gw.deliveries) and len(world.gw.deliveries) == 2
    assert any(s["name"] == "invalidate_approval" for s in world.store.spans(iid(world, "INV-2041")))


def test_a_sibling_invoice_gets_disputed_while_waiting_for_approval(world):
    world.eng.run(world.rid)
    world.approve_all()
    # Brightline gets another disputed invoice after the approval of INV-2043.
    from arfollowup.schema import Invoice
    world.ledger.invoices["INV-2060"] = Invoice("INV-2060", "C3", 50_000, "2026-12-01")
    world.ledger.add_message(Message("M-951", "C3", "2026-12-17", "We dispute INV-2060.", "INV-2060"))
    w2 = world.engine("worker-9")
    w2.start_run(world.rid)  # picks up the new invoice as a new item
    w2.run(world.rid)
    assert world.states()["INV-2043"] in ("HELD", "ESCALATED")
    assert not any("INV-2043" in delivery["subject"] for delivery in world.gw.deliveries)
    assert check_invariants(world.store, world.gw, world.ledger) == []


def test_paid_while_waiting_is_not_chased(world):
    world.eng.run(world.rid)
    world.approve_all()
    world.ledger.mark_paid("INV-2043")
    world.eng.run(world.rid)
    assert world.states()["INV-2043"] == "SKIPPED"
    assert not any("INV-2043" in d["subject"] for d in world.gw.deliveries)


def test_second_run_never_resends_the_same_reminder():
    w = World(cooldown_days=0)  # take the cooldown out of the picture: only the idempotency key is left
    w.drive()
    n = len(w.gw.deliveries)
    rid2 = w.eng.start_run("run-2026-12-17b")
    w.eng.run(rid2)
    w.rid = rid2
    w.approve_all()
    w.eng.run(rid2)
    assert len(w.gw.deliveries) == n
    assert {w.store.item(f"{rid2}:{i}")["state"] for i in ("INV-2041", "INV-2043", "INV-2048")} == {"SKIPPED"}


def test_cooldown_blocks_a_second_run_the_same_day():
    w = World()
    w.drive()
    rid2 = w.eng.start_run("run-2026-12-17c")
    w.eng.run(rid2)
    assert w.store.item(f"{rid2}:INV-2041")["data"]["decision"]["rule"] == "R10"


def test_reject_is_terminal_and_nothing_is_sent(world):
    world.eng.run(world.rid)
    world.eng.decide_approval(iid(world, "INV-2041"), "morgan", "ar_manager", "reject", "call them first")
    world.eng.run(world.rid)
    assert world.states()["INV-2041"] == "REJECTED" and world.gw.deliveries == []


def test_reviewer_catches_a_wrong_amount_and_the_retry_fixes_it():
    from arfollowup.models import FlakyModel, ScriptedModel
    w = World(model=FlakyModel(ScriptedModel(), 3, p_low=0, p_confident=0, p_draft_bug=1.0))
    w.eng.run(w.rid)
    spans = w.store.spans(iid(w, "INV-2043"))
    reviews = [s["attrs"] for s in spans if s["name"] == "review_draft"]
    assert reviews[0]["ok"] is False and "amount" in reviews[0]["problems"][0] and reviews[1]["ok"] is True


def test_drafter_that_never_gets_it_right_escalates():
    class Bad:
        name = "bad"
        def classify(self, t, p):
            from arfollowup.models import classify_v2
            return classify_v2(t)
        def draft(self, ctx, feedback=None):
            return {"subject": "x", "body": "Pay up or we will sue. " * 6}
    w = World(model=Bad())
    w.eng.run(w.rid)
    assert w.states()["INV-2043"] == "ESCALATED" and w.gw.deliveries == []


def test_audit_chain_detects_tampering():
    w = World()
    w.drive()
    assert w.store.verify_chain()
    w.store.x("UPDATE events SET payload='{\"state\":\"SENT\"}' WHERE id=(SELECT MIN(id) FROM events WHERE kind='state')")
    assert not w.store.verify_chain()


def test_state_is_durable_across_processes(tmp_path):
    db = str(tmp_path / "f.db")
    w = World()
    s1 = Store(db)
    e1 = Engine(s1, w.ledger, w.model, MailGateway(), w.clock)
    rid = e1.start_run()
    e1.run(rid)
    s1.db.close()
    e2 = Engine(Store(db), w.ledger, w.model, MailGateway(), w.clock, worker="after-restart")
    assert e2.status(rid)["status"] == "PAUSED" and len(e2.status(rid)["awaiting_approval"]) == 3


def test_masking_in_traces_and_events(world):
    world.drive()
    blob = json.dumps([world.store.spans(i["id"]) for i in world.store.items(world.rid)])
    for raw in ["marcus.bell@", "000123456789", "212-555-0142", "Dana", "Marcus", "ap@northwind-freight.example"]:
        assert raw not in blob, raw


def test_a_failed_send_then_an_edited_redraft_delivers_the_approved_text_not_the_stale_row():
    w = World(cooldown_days=0, gw={"faults": ["transient"] * 12}, max_send_attempts=1)
    w.eng.run(w.rid)
    w.approve_all()
    for _ in range(4):
        w.clock.advance(3600)
        w.eng.run(w.rid)
    assert w.states()["INV-2043"] == "FAILED" and w.gw.deliveries == []
    # a confirmed failure releases the account reservation; the failed attempt stays on record
    assert w.store.q("SELECT status FROM outbox WHERE item_id=?", iid(w, "INV-2043"))[0]["status"] == "failed"
    w.gw.faults.clear()
    rid2 = w.eng.start_run("run-2026-12-17-retry")
    w.rid = rid2
    w.eng.run(rid2)
    item = f"{rid2}:INV-2043"
    d = w.store.q("SELECT * FROM drafts WHERE item_id=?", item)[0]
    w.eng.edit_draft(item, "pat", "ar_clerk", d["subject"], d["body"] + "\nOur office is closed December 25.")
    w.eng.decide_approval(item, "morgan", "ar_manager", "approve")
    w.eng.run(rid2)
    sent = [x for x in w.gw.deliveries if "INV-2043" in x["subject"]]
    assert len(sent) == 1 and "closed December 25" in sent[0]["body"]
    assert check_invariants(w.store, w.gw, w.ledger) == []


def test_the_invariant_checker_sees_a_wrong_body_recipient_or_version():
    w = World()
    w.drive()
    assert check_invariants(w.store, w.gw, w.ledger) == []
    dl = w.gw.deliveries
    dl[0]["body"] += " extra"
    assert any("differs from the approved draft" in x for x in check_invariants(w.store, w.gw, w.ledger))
    dl[0]["body"] = dl[0]["body"].removesuffix(" extra")
    dl[1]["to"] = "someone@else.example"
    assert any("not the customer's" in x for x in check_invariants(w.store, w.gw, w.ledger))
    dl[1]["to"] = w.ledger.customers["C3"].email
    w.store.x("UPDATE approvals SET draft_version=99")
    assert any("exact draft version" in x for x in check_invariants(w.store, w.gw, w.ledger))


def test_cooldown_survives_a_restart_with_a_fresh_ledger():
    from arfollowup.schema import Invoice
    w = World()
    w.ledger.invoices["INV-2070"] = Invoice("INV-2070", "C3", 90_000, "2026-12-10")  # a second sendable invoice for Brightline
    w.eng.start_run(w.rid)
    w.eng.run(w.rid)
    w.eng.decide_approval(iid(w, "INV-2043"), "morgan", "ar_manager", "approve")
    w.eng.run(w.rid)
    from arfollowup.data import Ledger
    fresh = Ledger()
    fresh.invoices["INV-2070"] = w.ledger.invoices["INV-2070"]
    e2 = Engine(w.store, fresh, w.model, w.gw, w.clock, worker="after-restart")
    e2.run(w.rid)
    it = w.store.item(iid(w, "INV-2070"))
    assert it["state"] in ("HELD", "AWAITING_APPROVAL")
    if it["state"] == "AWAITING_APPROVAL":
        e2.decide_approval(it["id"], "morgan", "ar_manager", "approve")
        e2.run(w.rid)
    assert sum(1 for x in w.gw.deliveries if x["to"] == w.ledger.customers["C3"].email) == 1


def test_a_worker_that_lost_its_lease_cannot_write():
    from arfollowup.store import LeaseLost
    w = World()
    w.eng.run(w.rid)
    item = w.store.item(iid(w, "INV-2043"))
    with pytest.raises(LeaseLost):
        w.store.save_item(item, w.clock.now(), "worker-that-lost-it")


def test_a_killed_worker_keeps_its_lease_until_it_expires():
    w = World(faults={"after_steps": 3})
    with pytest.raises(SimulatedCrash):
        w.eng.run(w.rid)
    held = [r["id"] for r in w.store.q("SELECT id FROM items WHERE lease_owner='worker-1'")]
    assert held
    assert w.engine("worker-2")._advance(held[0]) == "LOCKED"
    w.clock.advance(301)
    assert w.engine("worker-2")._advance(held[0]) != "LOCKED"


def test_a_retry_after_a_gateway_failure_runs_every_send_check_again():
    w = World(gw={"faults": ["transient"] * 3}, max_send_attempts=3)
    w.eng.run(w.rid)
    w.eng.decide_approval(iid(w, "INV-2041"), "morgan", "ar_manager", "approve")
    w.eng.run(w.rid)
    assert w.states()["INV-2041"] == "APPROVED" and w.gw.deliveries == []  # waiting out a backoff, not in SENDING
    w.ledger.mark_paid("INV-2041")
    w.ledger.add_message(Message("M-960", "C1", "2026-12-17", "We dispute this invoice.", "INV-2041"))
    w.clock.advance(300)
    w.eng.run(w.rid)
    assert w.states()["INV-2041"] == "SKIPPED" and w.gw.deliveries == []


def test_a_message_that_sorts_earlier_or_arrives_the_same_day_still_voids_the_approval():
    w = World()
    w.eng.run(w.rid)
    w.eng.decide_approval(iid(w, "INV-2048"), "morgan", "ar_manager", "approve")
    w.ledger.add_message(Message("M-100", "C8", "2026-12-15", "We dispute this invoice - wrong amount.", "INV-2048"))  # id and date sort BEFORE M-905
    w.eng.run(w.rid)
    assert w.states()["INV-2048"] in ("ESCALATED", "AWAITING_APPROVAL") and not any("INV-2048" in d["subject"] for d in w.gw.deliveries)


def test_an_older_dispute_on_one_invoice_holds_the_customers_other_invoices():
    from arfollowup.schema import Invoice
    w = World()
    w.ledger.add_message(Message("M-800", "C3", "2026-12-10", "We dispute INV-2043.", "INV-2043"))
    w.ledger.add_message(Message("M-801", "C3", "2026-12-15", "Thanks, noted.", "INV-2043"))
    w.ledger.invoices["INV-3000"] = Invoice("INV-3000", "C3", 80_000, "2026-12-05")
    w.eng.start_run(w.rid)
    w.eng.run(w.rid)
    s = w.states()
    assert s["INV-2043"] == "ESCALATED" and s["INV-3000"] == "HELD"


def test_the_send_refuses_to_go_without_an_approval_row():
    w = World()
    w.eng.run(w.rid)
    item = iid(w, "INV-2043")
    w.store.x("UPDATE items SET state='APPROVED' WHERE id=?", item)  # forced: no approval was ever recorded
    w.eng.run(w.rid)
    assert w.states()["INV-2043"] == "AWAITING_APPROVAL" and w.gw.deliveries == []


def test_the_send_refuses_an_outbox_row_that_is_not_the_approved_version():
    w = World()
    w.eng.run(w.rid)
    item = iid(w, "INV-2043")
    w.eng.decide_approval(item, "morgan", "ar_manager", "approve")
    w.eng._advance(item, stop_at="SENDING")
    assert w.states()["INV-2043"] == "SENDING"
    w.store.x("UPDATE outbox SET draft_version=99 WHERE item_id=?", item)
    w.eng.run(w.rid)
    assert w.states()["INV-2043"] == "AWAITING_APPROVAL" and w.gw.deliveries == []


def test_a_delivery_that_succeeded_but_looked_like_a_failure_is_recorded_not_blocked_by_later_checks():
    w = World(gw={"faults": ["timeout_after_deliver"] * 3}, max_send_attempts=1)
    w.eng.run(w.rid)
    w.eng.decide_approval(iid(w, "INV-2043"), "pat", "ar_clerk", "approve")
    w.eng.run(w.rid)
    w.ledger.mark_paid("INV-2043")  # paid after the delivery happened
    w.clock.advance(300)
    w.eng.run(w.rid)
    assert w.states()["INV-2043"] == "SENT" and len(w.gw.deliveries) == 1
