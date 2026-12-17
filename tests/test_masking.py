import pytest

from arfollowup.util import Masker

M = Masker(["Dana Ortiz", "Priya Raman", "Marcus Bell"])


@pytest.mark.parametrize("raw", [
    "dana.ortiz@northwind-freight.example", "D.O'Hara@x.example", "UPPER@CASE.EXAMPLE", "mail dana@x.co.", "a+tag@sub.dom.example",
])
def test_emails_lose_the_whole_local_part(raw):
    out = M.text(f"write to {raw} please")
    assert "@" in out and out.split("@")[0].endswith("***") and "dana" not in out.lower().replace("***", "")


@pytest.mark.parametrize("raw", ["212-555-0142", "(212)555-0142", "(212) 555-0142", "+44 20 7946 0958", "6465550177", "+1 646.555.0177",
                                 "0001 2345 6789", "0001-2345-6789", "000123456789", "GB82 WEST 1234 5698 7654 32", "GB82WEST12345698765432"])
def test_phone_and_account_numbers_vanish_completely(raw):
    out = M.text(f"call {raw} now")
    assert "[number]" in out
    assert not any(ch.isdigit() for ch in out.replace("[number]", "")), out


def test_dates_amounts_and_ids_are_left_alone():
    s = "Invoice INV-2041 for $18,400.00 due 2026-12-17, ref 88213, total $1,000,000.00"
    assert M.text(s) == s


@pytest.mark.parametrize("raw,expect", [
    ("Dana Ortiz called", "D. O. called"), ("dana ortiz", "d. o."), ("DANA ORTIZ", "D. O."), ("ask for dana", "ask for D."), ("Ms. Ortiz", "Ms. O."),
    ("Raman's team", "R.'s team"), ("Marcus Bellamy", "M. Bellamy"),
])
def test_names_in_every_form_and_no_partial_word_damage(raw, expect):
    assert M.text(raw).replace("d. o.", "D. O.") == expect.replace("d. o.", "D. O.") or M.text(raw) == expect


def test_names_added_later_are_masked_because_the_masker_is_rebuilt():
    from conftest import World
    w = World()
    w.ledger.extra_names.append("Quentin Fairweather")
    assert "Fairweather" not in w.eng.masker.text("Please ask Quentin Fairweather")


def test_api_view_masks_every_stored_field(tmp_path):
    from conftest import World
    w = World()
    w.eng.run(w.rid)
    s = w.eng.masker.obj(w.store.item(f"{w.rid}:INV-2042"))
    assert "marcus.bell@" not in str(s) and "Marcus" not in str(s)


def test_timestamps_and_us_dates_survive_but_a_phone_after_them_does_not():
    assert M.text("sent 2026-12-17 10:00:00 and 12/17/2026 10:00 and 2026-12-17T10:00:00Z") == "sent 2026-12-17 10:00:00 and 12/17/2026 10:00 and 2026-12-17T10:00:00Z"
    out = M.text("on 2026-12-17 646-555-0177 called")
    assert "2026-12-17" in out and "555" not in out
