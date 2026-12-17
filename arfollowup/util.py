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


FIXTURE_NOON = 1_797_508_800.0  # 2026-12-17T12:00:00Z, the fixture's as-of date


class Clock:
    """Injectable clock so overnight runs, leases and backoff are testable. The default starts on the fixture's as-of date,
    so the business date and the synthetic ledger agree. Leases use one clock and business dates may use another."""

    def __init__(self, start: float = FIXTURE_NOON, *, source: Callable[[], float] | None = None):
        self.t = start
        self._source = source

    def now(self) -> float:
        return self.t if self._source is None else self._source()

    def advance(self, secs: float) -> None:
        if self._source is not None:
            raise RuntimeError("Cannot manually advance an external clock")
        self.t += secs

    def day(self) -> str:
        """Business date (UTC) of this clock."""
        from datetime import datetime
        return datetime.fromtimestamp(self.now(), UTC).date().isoformat()

    def iso(self) -> str:
        from datetime import datetime
        return datetime.fromtimestamp(self.now(), UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


_EMAIL = re.compile(r"(?<![\w.+-])[A-Za-z0-9._%+'-]+@([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,})", re.I)
_IBAN = re.compile(r"\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}(?: ?[A-Z0-9]{1,4})?\b")
_NUM = re.compile(r"(?<![\w$,])\+?\(?\d[\d ()./-]{6,}\d(?![\w])")
_ISO = re.compile(r"^\d{4}-\d{2}-\d{2}$")


_DATE_PREFIX = re.compile(r"^(\d{4}-\d{2}-\d{2}|\d{1,2}/\d{1,2}/\d{2,4})(?=\D|$)")


def _mask_number(m: re.Match) -> str:
    t = m.group(0)
    d = _DATE_PREFIX.match(t)
    if d:  # keep a leading date, still mask anything number-like after it
        return d.group(0) + _NUM.sub(_mask_number, t[d.end():]) if t[d.end():].strip() else t
    return t if len(re.sub(r"\D", "", t)) < 8 else "[number]"


class Masker:
    """Masks the personal data that must never reach traces, exports or the public page: email addresses (the whole local part),
    phone and account numbers (any run of 8+ digits, spaced or dashed; IBANs), and known contact names (full name, first name and
    surname, case-insensitive, whole words). Over-masking an ordinary word that happens to be a name is the accepted trade-off."""

    def __init__(self, names: list[str] | None = None):
        self.names = sorted({n.strip() for n in (names or []) if n and n.strip()}, key=len, reverse=True)

    def text(self, s: str) -> str:
        s = _EMAIL.sub(lambda m: "***@" + m.group(1), s)
        s = _IBAN.sub("[number]", s)
        s = _NUM.sub(_mask_number, s)
        for n in self.names:
            parts = n.split()
            s = re.sub(rf"\b{re.escape(n)}\b", ". ".join(p[0].upper() for p in parts) + ".", s, flags=re.I)
            for p in parts:
                if len(p) > 1:
                    s = re.sub(rf"\b{re.escape(p)}\b", p[0].upper() + ".", s, flags=re.I)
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
