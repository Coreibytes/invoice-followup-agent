"""Background worker: runs as its own process against the same database as the API.
`--once` does one pass (for cron or a test); the default loops. A replacement worker can resume after the lease expires."""
from __future__ import annotations

import argparse
import time
from contextlib import closing
from uuid import uuid4

from .data import Ledger
from .engine import Engine
from .mail import ReceiptGateway
from .models import ScriptedModel
from .store import Store
from .util import Clock


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="arfollowup.worker")
    ap.add_argument("--db", default="followup.db")
    ap.add_argument("--run", default=None)
    ap.add_argument("--once", action="store_true")
    ap.add_argument("--interval", type=float, default=30.0)
    ap.add_argument("--prompt", default="v2")
    a = ap.parse_args(argv)
    store = Store(a.db)
    receipts = ":memory:" if a.db == ":memory:" else a.db + ".mail.db"
    # Real wall time drives leases. The receipt simulator persists the business clock across restarts.
    with closing(store.db), closing(ReceiptGateway(receipts)) as gateway:
        eng = Engine(store, Ledger(), ScriptedModel(), gateway, clock=Clock(source=time.time), business=gateway.clock,
                     worker=f"worker-{uuid4().hex}", prompt=a.prompt, sleep=time.sleep)
        run_id = eng.start_run(a.run)
        while True:
            st = eng.run(run_id)
            print(f"{run_id}: {st['status']} {st['counts']}", flush=True)
            if a.once or st["status"] == "DONE":
                return 0
            time.sleep(a.interval)


if __name__ == "__main__":
    raise SystemExit(main())
