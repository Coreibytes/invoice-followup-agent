import json
import threading
import urllib.error
import urllib.request

import pytest
from conftest import World

from arfollowup.api import make_server


@pytest.fixture
def api():
    w = World()
    srv = make_server(w.eng)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}"

    def call(method, path, token=None, body=None):
        req = urllib.request.Request(base + path, json.dumps(body).encode() if body is not None else None, method=method,
                                     headers={"authorization": f"Bearer {token}"} if token else {})
        try:
            with urllib.request.urlopen(req) as r:  # noqa: S310
                return r.status, json.loads(r.read())
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read())
    yield w, call
    srv.shutdown()


def test_auth_and_health(api):
    w, call = api
    assert call("GET", "/healthz")[1]["ok"] is True
    assert call("GET", f"/runs/{w.rid}")[0] == 401
    assert call("GET", f"/runs/{w.rid}", "nope")[0] == 401


def test_full_flow_over_http(api):
    w, call = api
    assert call("POST", "/runs/" + w.rid + "/work", "tok-clerk")[0] == 403  # only managers start work
    code, st = call("POST", f"/runs/{w.rid}/work", "tok-manager")
    assert code == 200 and st["status"] == "PAUSED"
    item = f"{w.rid}:INV-2041"
    assert call("POST", f"/items/{item}/approve", "tok-clerk", {"version": 1})[0] == 403
    assert call("POST", f"/items/{item}/approve", "tok-viewer", {"version": 1})[0] == 403
    assert call("POST", f"/items/{item}/approve", "tok-manager", {"version": 7})[0] == 409
    assert call("POST", f"/items/{item}/approve", "tok-manager", {"version": 1})[0] == 200
    assert call("POST", f"/items/{item}/approve", "tok-manager", {"version": 1})[0] == 409
    code, st = call("POST", f"/runs/{w.rid}/work", "tok-manager")
    assert st["counts"]["SENT"] == 1 and len(w.gw.deliveries) == 1
    code, ex = call("GET", f"/items/{item}/explain", "tok-viewer")
    assert code == 200 and any("mail gateway accepted the message" in line for line in ex["lines"])


def test_edit_endpoint_runs_the_reviewer(api):
    w, call = api
    call("POST", f"/runs/{w.rid}/work", "tok-manager")
    item = f"{w.rid}:INV-2043"
    d = call("GET", f"/items/{item}", "tok-manager")[1]["drafts"][0]
    code, r = call("POST", f"/items/{item}/edit", "tok-clerk", {"subject": d["subject"], "body": d["body"].replace("$2,150.00", "$9.00"), "version": 1})
    assert code == 422 and "amount" in r["problems"][0]
    code, r = call("POST", f"/items/{item}/edit", "tok-clerk", {"subject": d["subject"], "body": d["body"]})
    assert code == 422 and "version" in r["error"]  # an edit must say which version it saw


def test_personal_data_is_masked_for_everyone_without_the_pii_permission(api):
    w, call = api
    call("POST", f"/runs/{w.rid}/work", "tok-manager")
    item = f"{w.rid}:INV-2042"
    seen = {}
    for tok in ("tok-clerk", "tok-viewer", "tok-manager", "tok-auditor"):
        seen[tok] = json.dumps(call("GET", f"/items/{item}", tok)[1])
    for tok in ("tok-clerk", "tok-viewer"):
        assert "marcus.bell@" not in seen[tok] and "Marcus" not in seen[tok]
    assert "marcus.bell@halcyon-health.example" in seen["tok-manager"]
    trace = json.dumps(call("GET", f"/items/{item}/trace", "tok-manager")[1])
    assert "marcus.bell@" not in trace  # traces are masked at write time, for every role


def test_unknown_routes_and_items(api):
    w, call = api
    assert call("GET", "/items/nope", "tok-manager")[0] == 404
    assert call("GET", "/wat", "tok-manager")[0] == 404


def test_approve_requires_the_version_you_reviewed(api):
    w, call = api
    call("POST", f"/runs/{w.rid}/work", "tok-manager")
    code, r = call("POST", f"/items/{w.rid}:INV-2041/approve", "tok-manager", {})
    assert code == 422 and "version" in r["error"]
