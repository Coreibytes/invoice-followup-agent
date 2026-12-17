import json

from arfollowup.models import FlakyModel, HttpModel, ScriptedModel, classify_v2, parse_date


def test_parse_date_rolls_over_the_year_and_prefers_the_cue():
    assert parse_date("until January 4") == "2027-01-04"
    assert parse_date("on Jan 3rd") == "2027-01-03"
    assert parse_date("December 23") == "2026-12-23"
    assert parse_date("no date here") is None
    assert parse_date("Feb 30") is None
    assert classify_v2("Finance approves on December 21 and we will pay by December 23.").date == "2026-12-23"


def test_negation_and_disputes():
    assert classify_v2("We haven't paid yet.").intent == "none"
    assert classify_v2("Not paid yet - can we get two more weeks?").intent == "extension_request"
    assert classify_v2("We have not paid because the amount is incorrect.").intent == "dispute"


def test_flaky_model_is_seeded_and_reproducible():
    def run(seed):
        m = FlakyModel(ScriptedModel(), seed, p_low=0.5, p_confident=0.2)
        return [m.classify("We already paid this on December 3.", "v2").intent for _ in range(30)]
    assert run(7) == run(7) and run(7) != run(8)


def test_flaky_draft_bug_only_on_first_attempt():
    ctx = {"invoice_id": "INV-1", "customer_name": "X", "contact_first": "A", "amount_cents": 10_000, "due": "2026-12-01", "stage": 1, "kind": "reminder", "days_overdue": 5}
    m = FlakyModel(ScriptedModel(), 1, p_draft_bug=1.0)
    assert "$101.00" in m.draft(ctx)["body"] and "$100.00" in m.draft(ctx, feedback="amount")["body"]


def fake(text):
    return lambda req: json.dumps({"content": [{"type": "text", "text": text}]}).encode()


def test_http_model_parses_and_fails_closed():
    ok = HttpModel("https://x.example", "k", "m", fake('Sure: {"intent": "dispute", "confidence": 0.9, "date": null, "evidence": "hold"}'))
    assert ok.classify("hi", "v2").intent == "dispute"
    bad = HttpModel("https://x.example", "k", "m", fake("I think it is a dispute"))
    c = bad.classify("hi", "v2")
    assert (c.intent, c.confidence) == ("none", 0.0)  # unparseable -> confidence 0 -> a person looks
    odd = HttpModel("https://x.example", "k", "m", fake('{"intent": "refund", "confidence": 0.99}'))
    assert odd.classify("hi", "v2").confidence == 0.0  # unknown label is never trusted
    assert HttpModel("https://x.example", "k", "m", fake("nope")).draft({"a": 1}) == {"subject": "", "body": ""}


def test_http_model_sends_key_in_header_only():
    seen = {}

    def tr(req):
        seen["h"], seen["b"] = dict(req.header_items()), req.data
        return fake('{"intent":"none","confidence":1}')(req)
    HttpModel("https://x.example", "SECRET", "m", tr).classify("hello", "v2")
    assert seen["h"]["X-api-key"] == "SECRET" and b"SECRET" not in seen["b"]


def test_http_versions_use_distinct_prompts_and_the_same_reply():
    sent = []

    def capture(req):
        sent.append(json.loads(req.data))
        return fake('{"intent":"none","confidence":0.8}')(req)

    model = HttpModel("https://x.example", "k", "m", capture)
    for version in ("v1", "v2"):
        model.classify("Invoices are reviewed on Friday.", version)
    assert sent[0]["system"] != sent[1]["system"]
    assert sent[0]["messages"] == sent[1]["messages"]


def test_http_invalid_confidence_dates_and_unavailable_provider_force_review():
    for result in [{"intent": "none", "confidence": 1.5},
                   {"intent": "none", "confidence": True},
                   {"intent": "out_of_office", "confidence": 0.9, "date": "2026-02-31"},
                   {"intent": "promise_to_pay", "confidence": 0.9, "date": None}]:
        model = HttpModel("https://x.example", "k", "m", fake(json.dumps(result)))
        assert model.classify("Hi", "v2").confidence == 0

    def offline(req):
        raise TimeoutError

    model = HttpModel("https://x.example", "k", "m", offline)
    assert model.classify("Hi", "v2").confidence == 0
    assert model.draft({}) == {"subject": "", "body": ""}
