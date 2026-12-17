"""Background worker: runs as its own process against the same database as the API.
`--once` does one pass (for cron or a test); the default loops. Crash it any time: the next pass resumes."""
from __future__ import annotations

import argparse
import time

from .data import Ledger
from .engine import Engine
from .mail import MailGateway
from .models import ScriptedModel
from .store import Store


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="arfollowup.worker")
    ap.add_argument("--db", default="followup.db")
    ap.add_argument("--run", default=None)
    ap.add_argument("--once", action="store_true")
    ap.add_argument("--interval", type=float, default=30.0)
    ap.add_argument("--prompt", default="v2")
    a = ap.parse_args(argv)
    store = Store(a.db)
    eng = Engine(store, Ledger(), ScriptedModel(), MailGateway(), worker=f"worker-{int(time.time()) % 10000}", prompt=a.prompt)
    run_id = eng.start_run(a.run)
    while True:
        st = eng.run(run_id)
        print(f"{run_id}: {st['status']} {st['counts']}", flush=True)
        if a.once or st["status"] == "DONE":
            return 0
        time.sleep(a.interval)


if __name__ == "__main__":
    raise SystemExit(main())
