import pytest

from arfollowup.data import Ledger
from arfollowup.engine import Engine, SimulatedCrash
from arfollowup.mail import MailGateway
from arfollowup.models import ScriptedModel
from arfollowup.store import Store
from arfollowup.util import Clock


class World:
    def __init__(self, **kw):
        self.store, self.ledger, self.gw, self.clock = Store(), Ledger(), MailGateway(**kw.pop("gw", {})), Clock()
        self.gw.clock = self.clock  # provider acceptance is stamped with the same business clock
        self.model = kw.pop("model", None) or ScriptedModel()
        self.kw = kw
        self.eng = self.engine("worker-1", **{k: v for k, v in kw.items() if k == "faults"})
        self.rid = self.eng.start_run()

    def engine(self, worker, **kw):
        return Engine(self.store, self.ledger, self.model, self.gw, self.clock, worker=worker, **{**{k: v for k, v in self.kw.items() if k != "faults"}, **kw})

    def approve_all(self, eng=None, role="ar_manager", who="morgan"):
        eng = eng or self.eng
        n = 0
        for it in self.store.items(self.rid):
            if it["state"] == "AWAITING_APPROVAL":
                eng.decide_approval(it["id"], who, role, "approve")
                n += 1
        return n

    def states(self):
        return {i["invoice_id"]: i["state"] for i in self.store.items(self.rid)}

    def drive(self, workers=5):
        """Run, approve, run again; if a worker dies, a fresh one takes over after the lease expires."""
        eng = self.eng
        for n in range(workers):
            try:
                eng.run(self.rid)
                self.approve_all(eng)
                eng.run(self.rid)
                self.approve_all(eng)
                st = eng.run(self.rid)
                if st["status"] == "DONE":
                    return st
            except SimulatedCrash:
                self.clock.advance(400)
                eng = self.engine(f"worker-{n + 2}")
        raise AssertionError("did not finish")


@pytest.fixture
def world():
    return World()
