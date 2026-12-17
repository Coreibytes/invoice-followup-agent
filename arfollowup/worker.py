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
from .util import FIXTURE_NOON, Clock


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
    # Leases and retries use real wall time. Business dates start at the fixture's noon and advance with elapsed time, so the
    # synthetic ledger and the provider's acceptance times agree; a real deployment would pass its own business clock.
    started = time.time()
    business = Clock(source=lambda: FIXTURE_NOON + (time.time() - started))
    with closing(store.db), closing(ReceiptGateway(receipts, clock=business)) as gateway:
        eng = Engine(store, Ledger(), ScriptedModel(), gateway, clock=Clock(source=time.time), business=business,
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
