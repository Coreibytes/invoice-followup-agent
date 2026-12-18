"""Small JSON API over the engine (stdlib only). Roles come from bearer tokens; personal data is masked
unless the role holds the 'pii' permission; every mutation goes through the engine's checks."""
from __future__ import annotations

import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from .engine import Engine, PermissionDenied, ReviewFailed, StaleApproval
from .schema import ROLE_PERMS
from .trace import explain

DEFAULT_TOKENS = {"tok-clerk": ("pat", "ar_clerk"), "tok-manager": ("morgan", "ar_manager"), "tok-auditor": ("avery", "auditor"), "tok-viewer": ("sam", "viewer")}


def make_server(engine: Engine, tokens: dict | None = None, host: str = "127.0.0.1", port: int = 0) -> ThreadingHTTPServer:
    tokens, lock = tokens or DEFAULT_TOKENS, threading.RLock()
    store = engine.store

    class H(BaseHTTPRequestHandler):
        def log_message(self, *a):  # quiet
            pass

        def _send(self, code: int, obj) -> None:
            b = json.dumps(obj, default=str).encode()
            self.send_response(code)
            self.send_header("content-type", "application/json")
            self.send_header("content-length", str(len(b)))
            self.end_headers()
            self.wfile.write(b)

        def _auth(self):
            t = (self.headers.get("authorization") or "").removeprefix("Bearer ").strip()
            return tokens.get(t)

        def _body(self) -> dict:
            n = int(self.headers.get("content-length") or 0)
            try:
                return json.loads(self.rfile.read(n) or b"{}")
            except ValueError:
                return {}

        def _view(self, who, obj):
            return obj if "pii" in ROLE_PERMS[who[1]] else engine.masker.obj(obj)

        def _route(self, method: str) -> None:
            if self.path == "/healthz":
                return self._send(200, {"ok": True, "audit_chain_ok": store.verify_chain()})
            who = self._auth()
            if not who:
                return self._send(401, {"error": "missing or unknown token"})
            parts = [p for p in self.path.split("?")[0].split("/") if p]
            body = self._body() if method == "POST" else {}
            perms = ROLE_PERMS[who[1]]
            try:
                with lock:
                    if method == "POST" and parts == ["runs"]:
                        if "start_run" not in perms:
                            raise PermissionDenied("role cannot start runs")
                        return self._send(201, {"run_id": engine.start_run(body.get("run_id"))})
                    if method == "POST" and len(parts) == 3 and parts[0] == "runs" and parts[2] == "work":
                        if "start_run" not in perms:
                            raise PermissionDenied("role cannot run work")
                        return self._send(200, engine.run(parts[1]))
                    if method == "GET" and len(parts) == 2 and parts[0] == "runs":
                        st = engine.status(parts[1])
                        st["items"] = [{"id": i["id"], "invoice": i["invoice_id"], "state": i["state"], "rule": i["data"].get("decision", {}).get("rule")}
                                       for i in store.items(parts[1])]
                        return self._send(200, st)
                    if len(parts) >= 2 and parts[0] == "items":
                        iid = parts[1]
                        if method == "GET" and len(parts) == 2:
                            it = store.item(iid)
                            drafts = [dict(r) for r in store.q("SELECT * FROM drafts WHERE item_id=? ORDER BY version", iid)]
                            aps = [dict(r) for r in store.q("SELECT * FROM approvals WHERE item_id=? ORDER BY id", iid)]
                            result = {"item": it, "drafts": drafts, "approvals": aps}
                            if "resolve" in perms:
                                result["resolution_revision"] = it["data"].get("watermark")
                            return self._send(200, self._view(who, result))
                        if method == "GET" and parts[2:] == ["trace"]:
                            return self._send(200, {"spans": engine.masker.obj(store.spans(iid))})
                        if method == "GET" and parts[2:] == ["explain"]:
                            return self._send(200, {"lines": explain(store.spans(iid))})
                        if method == "POST" and parts[2:] in (["approve"], ["reject"]):
                            if type(body.get("version")) is not int:
                                return self._send(422, {"error": "version is required: say which draft version you reviewed"})
                            r = engine.decide_approval(iid, who[0], who[1], parts[2], body.get("note", ""), body.get("version"))
                            return self._send(200, r)
                        if method == "POST" and parts[2:] == ["edit"]:
                            if type(body.get("version")) is not int:
                                return self._send(422, {"error": "version is required: say which draft version you edited"})
                            return self._send(200, engine.edit_draft(iid, who[0], who[1], body.get("subject", ""), body.get("body", ""), body["version"]))
                        if method == "POST" and parts[2:] == ["reconcile"]:
                            return self._send(200, engine.reconcile(iid, who[0], who[1], body.get("outcome", ""), body.get("note", "")))
                    if method == "POST" and len(parts) == 3 and parts[0] == "customers" and parts[2] == "resolve":
                        if "resolve" not in perms:
                            raise PermissionDenied("only a manager can resolve a hold")
                        if not isinstance(body.get("revision"), str) or not body["revision"]:
                            raise ValueError("pass the resolution_revision from the reviewed item as revision")
                        return self._send(200, engine.resolve(parts[1], body.get("message", ""), who[0], who[1],
                                                              body.get("note", ""), revision=body["revision"]))
                self._send(404, {"error": "not found"})
            except PermissionDenied as e:
                self._send(403, {"error": str(e)})
            except StaleApproval as e:
                self._send(409, {"error": str(e)})
            except ReviewFailed as e:
                self._send(422, {"error": "draft failed review", "problems": e.problems})
            except ValueError as e:
                self._send(422, {"error": str(e)})
            except KeyError:
                self._send(404, {"error": "not found"})

        def do_GET(self):
            self._route("GET")

        def do_POST(self):
            self._route("POST")

    return ThreadingHTTPServer((host, port), H)
