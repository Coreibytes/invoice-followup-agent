"""CLI: `python -m arfollowup demo` runs the overnight scenario end to end and prints what happened."""
from __future__ import annotations

import sys

from .data import Ledger
from .engine import Engine, SimulatedCrash, check_invariants
from .mail import MailGateway
from .models import ScriptedModel
from .store import Store
from .trace import explain
from .util import Clock


def demo() -> int:
    clk = Clock()
    store, ledger, gw = Store(), Ledger(), MailGateway(clock=clk)
    eng = Engine(store, ledger, ScriptedModel(), gw, clk, faults={"after_gateway_before_mark": 1})
    rid = eng.start_run()
    print("1. overnight pass:", eng.run(rid))
    for iid, role, who in [("INV-2043", "ar_clerk", "pat"), ("INV-2041", "ar_manager", "morgan"), ("INV-2048", "ar_manager", "morgan")]:
        eng.decide_approval(f"{rid}:{iid}", who, role, "approve", version=store.item(f"{rid}:{iid}")["version"])
    print("2. approvals recorded; worker resumes and is killed after a send was delivered but before it was recorded")
    try:
        eng.run(rid)
    except SimulatedCrash as c:
        print("   crash:", c)
    clk.advance(400)
    eng2 = Engine(store, ledger, ScriptedModel(), gw, clk, worker="worker-2")
    print("3. new worker:", eng2.run(rid))
    print(f"   deliveries: {len(gw.deliveries)}, duplicates: {len(gw.deliveries) - len({d['key'] for d in gw.deliveries})}, violations: {check_invariants(store, gw, ledger, strict=True)}")
    print("4. why was INV-2042 not chased?")
    for line in explain(store.spans(f"{rid}:INV-2042")):
        print("   -", line)
    return 0


if __name__ == "__main__":
    sys.exit(demo() if (sys.argv[1:] or ["demo"])[0] == "demo" else 2)
