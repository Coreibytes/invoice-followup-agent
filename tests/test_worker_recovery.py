"""Separate process and database boundaries for the local provider simulator."""
import subprocess
import sys
import time
from contextlib import closing

from arfollowup.data import Ledger
from arfollowup.engine import Engine
from arfollowup.mail import ReceiptGateway
from arfollowup.models import ScriptedModel
from arfollowup.store import Store
from arfollowup.util import Clock


def test_receipt_key_survives_independent_connections(tmp_path):
    path = str(tmp_path / "mail.db")
    with closing(ReceiptGateway(path)) as first, closing(ReceiptGateway(path)) as second:
        args = ("same-key", "a@example.test", "Reminder", "Sample")
        receipt = first.send(*args)
        assert second.send(*args) == receipt
        assert first.db.execute("SELECT COUNT(*) FROM receipts").fetchone()[0] == 1


def test_fresh_worker_recovers_provider_receipt_after_process_exit(tmp_path):
    db = str(tmp_path / "followup.db")
    mail_db = db + ".mail.db"
    store = Store(db)
    with closing(store.db), closing(ReceiptGateway(mail_db)) as provider:
        engine = Engine(store, Ledger(), ScriptedModel(), provider, clock=Clock(source=time.time))
        run_id = engine.start_run()
        engine.run(run_id)
        item = f"{run_id}:INV-2043"
        engine.decide_approval(item, "pat", "ar_clerk", "approve")

        # Only the child exits abruptly. Shorten the lease instead of waiting five minutes.
        crash = """
import os
from arfollowup import engine, worker
engine.LEASE_SECS = 0.05
def exit_after_receipt(self, name):
    if name == 'after_gateway_before_mark':
        os._exit(73)
engine.Engine._fault = exit_after_receipt
worker.main()
"""
        args = ["--db", db, "--once"]
        proc = subprocess.run([sys.executable, "-c", crash, *args], timeout=15)
        assert proc.returncode == 73
        assert store.item(item)["state"] == "SENDING"
        pending = store.q("SELECT * FROM outbox WHERE item_id=?", item)[0]
        assert pending["status"] == "pending" and pending["gateway_id"] is None
        receipt = provider.find(pending["key"])
        assert receipt is not None

        time.sleep(0.10)
        subprocess.run([sys.executable, "-m", "arfollowup.worker", *args], check=True, timeout=15)
        assert store.item(item)["state"] == "SENT"
        assert store.item(item)["data"]["gateway_id"] == receipt
        assert provider.db.execute("SELECT COUNT(*) FROM receipts").fetchone()[0] == 1
        names = [span["name"] for span in store.spans(item)]
        assert names.count("send") == 1
        assert names.count("send_recovered") == 1
        assert store.verify_chain()
