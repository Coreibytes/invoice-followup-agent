from __future__ import annotations

import hashlib
import json
import re
from collections.abc import Callable
from datetime import date, timedelta, UTC


def sha(*parts: object) -> str:
    h = hashlib.sha256()
    for p in parts:
        h.update(json.dumps(p, sort_keys=True, default=str).encode())
        h.update(b"\x1f")
    return h.hexdigest()


def d(s: str) -> date:
    return date.fromisoformat(s)


def days_between(later: str, earlier: str) -> int:
    return (d(later) - d(earlier)).days


def add_days(s: str, n: int) -> str:
    return (d(s) + timedelta(days=n)).isoformat()


def money(cents: int, cur: str = "USD") -> str:
    return f"${cents / 100:,.2f}" if cur == "USD" else f"{cents / 100:,.2f} {cur}"


class Clock:
    """Injectable clock so overnight runs, leases and backoff are testable."""

    def __init__(self, start: float = 1_800_000_000.0):
        self.t = start

    def now(self) -> float:
        return self.t

    def advance(self, secs: float) -> None:
        self.t += secs

    def iso(self) -> str:
        from datetime import datetime
        return datetime.fromtimestamp(self.t, UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


_EMAIL = re.compile(r"\b([A-Za-z0-9._%+-])([A-Za-z0-9._%+-]*)@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b")
_ACCT = re.compile(r"\b(?:[A-Z]{2}\d{2}[A-Z0-9]{10,30}|\d{8,17})\b")
_PHONE = re.compile(r"(?<!\w)(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b")


class Masker:
    """Masks the personal data that must never reach traces, exports or the public page:
    email local parts, phone numbers, bank account numbers, and known contact names."""

    def __init__(self, names: list[str] | None = None):
        self.names = sorted({n for n in (names or []) if n}, key=len, reverse=True)

    def text(self, s: str) -> str:
        s = _EMAIL.sub(lambda m: f"{m.group(1)}***@{m.group(3)}", s)
        s = _PHONE.sub("***-***-****", s)
        s = _ACCT.sub(lambda m: "****" + m.group(0)[-4:], s)
        for n in self.names:
            initials = ". ".join(p[0] for p in n.split()) + "."
            s = re.sub(re.escape(n), initials, s)
            first = n.split()[0]
            s = re.sub(rf"\b{re.escape(first)}\b", first[0] + ".", s)
        return s

    def obj(self, o: object) -> object:
        if isinstance(o, str):
            return self.text(o)
        if isinstance(o, dict):
            return {k: self.obj(v) for k, v in o.items()}
        if isinstance(o, (list, tuple)):
            return [self.obj(v) for v in o]
        return o


def retry(fn: Callable, attempts: int, sleep: Callable[[float], None], base: float, retry_on: tuple[type[BaseException], ...]):
    last: BaseException | None = None
    for i in range(attempts):
        try:
            return fn()
        except retry_on as e:  # noqa: PERF203
            last = e
            if i < attempts - 1:
                sleep(base * (2 ** i))
    assert last is not None
    raise last
