"""Additional acceptance tests for the invoice follow-up agent.

Run from the repository root.
    python -m pytest -q tests/test_invoice_preflight.py

Uses the repository's synthetic ledger, simulated delivery and temporary SQLite.
No API keys, external services or real email. Baseline commit c3967de.
"""
from __future__ import annotations

import json
import time
from dataclasses import replace
from pathlib import Path

import pytest
from conftest import World

from arfollowup import worker
from arfollowup.engine import ReviewFailed, SimulatedCrash
from arfollowup.models import ScriptedModel
from arfollowup.schema import Message

INV = "INV-2043"
CUSTOMER = "C3"


def approve_brightline(world):
    """Approve only the $2,150.00 Brightline reminder as an AR clerk."""
    world.eng.run(world.rid)
    item = f"{world.rid}:{INV}"
    record = world.store.item(item)
    assert record["state"] == "AWAITING_APPROVAL"
    assert record["data"]["required_role"] == "ar_clerk"
    world.eng.decide_approval(item, "pat", "ar_clerk", "approve", version=record["version"])
    assert world.gw.deliveries == []
    return item


@pytest.mark.parametrize(
    "amendment",
    [
        pytest.param({"amount_cents": 150_000}, id="remaining-balance-1500"),
        pytest.param({"amount_cents": 1_200_000}, id="crosses-manager-threshold"),
        pytest.param({"due": "2026-11-18"}, id="due-date-changes-to-stage-3"),
        pytest.param({"recipient": "new-ap@brightline-studios.example"}, id="recipient-changed"),
    ],
)
def test_material_change_requires_fresh_approval(world, amendment):
    item = approve_brightline(world)
    if "recipient" in amendment:
        before = world.ledger.customers[CUSTOMER]
        world.ledger.customers[CUSTOMER] = replace(before, email=amendment["recipient"])
    else:
        before = world.ledger.invoices[INV]
        world.ledger.invoices[INV] = replace(before, **amendment)

    world.eng.run(world.rid)
    assert not world.gw.deliveries, "The old approval was used despite a change to the ledger or recipient."
    assert world.store.item(item)["state"] not in {"APPROVED", "SENDING", "SENT"}, "Invalidate the stale approval."


def test_dispute_on_existing_sibling_blocks_approved_reminder(world):
    item = approve_brightline(world)
    assert world.ledger.invoices["INV-2049"].customer_id == CUSTOMER
    msg = Message("M-999", CUSTOMER, "2026-12-17", "We dispute this invoice. The rate is wrong.", "INV-2049")
    assert ScriptedModel().classify(msg.body, "v2").intent == "dispute"
    world.ledger.add_message(msg)
    world.eng.run(world.rid)
    assert not world.gw.deliveries, "A sibling invoice was disputed after approval. Hold the customer account."
    assert world.store.item(item)["state"] in {"HELD", "ESCALATED"}


def test_paid_while_in_outbox_prevents_first_delivery(world):
    item = approve_brightline(world)
    world.eng._advance(item, stop_at="SENDING")
    assert world.store.item(item)["state"] == "SENDING"
    assert not world.gw.deliveries
    world.ledger.mark_paid(INV)
    world.engine("replacement-worker").run(world.rid)
    assert not world.gw.deliveries, "A pending, undelivered reminder went out after payment."
    assert world.store.item(item)["state"] in {"SKIPPED", "HELD", "ESCALATED"}


@pytest.mark.parametrize("bad_field", ["subject", "body"])
def test_conflicting_invoice_facts_cannot_pass_review(world, bad_field):
    world.eng.run(world.rid)
    item = f"{world.rid}:{INV}"
    draft = world.store.q("SELECT * FROM drafts WHERE item_id=? ORDER BY version DESC LIMIT 1", item)[0]
    subject, body = draft["subject"], draft["body"]
    assert "$2,150.00" in body
    if bad_field == "subject":
        subject = "Invoice INV-2053: $8,500.00 past due"
    else:
        body += "\nThe total due on this invoice is $8,500.00."
    with pytest.raises(ReviewFailed):
        world.eng.edit_draft(item, "lisa", "ar_clerk", subject, body)
    assert world.store.item(item)["version"] == draft["version"]


def test_worker_uses_a_clock_that_advances_without_manual_ticks(monkeypatch, tmp_path):
    # Capture the clock actually configured by the CLI, preserving its normal constructor.
    captured = []
    constructor = worker.Engine

    def record_engine(*args, **kwargs):
        instance = constructor(*args, **kwargs)
        captured.append(instance)
        return instance

    monkeypatch.setattr(worker, "Engine", record_engine)
    worker.main(["--db", str(tmp_path / "worker.db"), "--once"])
    engine = captured[0]
    try:
        before = engine.clock.now()
        time.sleep(0.05)
        assert engine.clock.now() > before, "Worker time is frozen. Lease expiry and retry deadlines cannot arrive."
    finally:
        engine.store.db.close()


def test_every_advertised_crash_step_really_interrupts_the_worker(monkeypatch):
    # Observe actual exceptions. A normal successful run cannot count as a crash test.
    n = json.loads((Path(__file__).resolve().parents[1] / "evals" / "gates.json").read_text())["kill_steps"]
    probe = World()
    probe.drive()
    assert n == probe.eng.steps, f"Advertised {n} transition points, observed {probe.eng.steps}."
    crashes = []
    engine_class = type(probe.eng)
    original = engine_class.run

    def count_interruptions(self, *args, **kwargs):
        try:
            return original(self, *args, **kwargs)
        except SimulatedCrash:
            crashes.append(self.steps)
            raise

    monkeypatch.setattr(engine_class, "run", count_interruptions)
    for step in range(1, n + 1):
        crashes.clear()
        w = World(faults={"after_steps": step})
        w.drive(workers=8)
        assert crashes == [step], f"Fault {step} should actually fire exactly once."
        assert len(w.gw.deliveries) == 3
        assert len({delivery["key"] for delivery in w.gw.deliveries}) == 3
