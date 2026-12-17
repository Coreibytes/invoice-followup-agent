"""Reproduce two wrong outcomes of the v1 prompt, read their traces, and turn them into regression cases.
Prints the cases; `--write` updates evals/cases/incidents.json. A test checks the committed file matches this output."""
from __future__ import annotations

import json
import sys
from pathlib import Path

from arfollowup.data import Ledger
from arfollowup.engine import Engine
from arfollowup.mail import MailGateway
from arfollowup.models import ScriptedModel
from arfollowup.store import Store
from arfollowup.trace import to_eval_case

DRILL = [("INV-2042", "dispute", "INC-001", "Final notice was drafted for a customer whose procurement team had put the invoice on hold. A manager caught it at approval."),
         ("INV-2045", "promise_to_pay", "INC-002", "A customer who promised payment by December 23 was drafted a final notice. The v1 prompt did not read 'will pay by'.")]


def build() -> list[dict]:
    store, ledger = Store(), Ledger()
    eng = Engine(store, ledger, ScriptedModel(), MailGateway(), prompt="v1")
    rid = eng.start_run()
    eng.run(rid)
    out = []
    for inv, expected, cid, note in DRILL:
        item = store.item(f"{rid}:{inv}")
        assert item["state"] == "AWAITING_APPROVAL", (inv, item["state"])
        eng.decide_approval(item["id"], "morgan", "ar_manager", "reject", "customer already told us why: see their reply")
        out.append(to_eval_case(item, store.spans(item["id"]), eng.masker.text(item["data"]["reply"]), expected, note, cid,
                                 message=item["data"]["cls"]["message"]))
    return out


if __name__ == "__main__":
    cases = build()
    if "--write" in sys.argv:
        Path(__file__).resolve().parents[1].joinpath("evals/cases/incidents.json").write_text(json.dumps(cases, indent=1) + "\n")
    print(json.dumps(cases, indent=1))
