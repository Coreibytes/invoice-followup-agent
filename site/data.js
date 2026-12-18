window.DEMO={
 "as_of": "2026-12-17",
 "evals": {
  "book": {
   "v1": {
    "match": 8,
    "n": 13,
    "rows": [
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "send",
      "expected_hold_until": null,
      "expected_kind": "reminder",
      "expected_owner": null,
      "expected_role": "ar_manager",
      "got": "send",
      "hold_until": null,
      "invoice": "INV-2041",
      "kind": "reminder",
      "kind_ok": true,
      "ok": true,
      "owner": null,
      "owner_ok": true,
      "role": "ar_manager",
      "role_ok": true,
      "rule": "R11",
      "why": ""
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "escalate",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": "ar_manager",
      "expected_role": null,
      "got": "send",
      "hold_until": null,
      "invoice": "INV-2042",
      "kind": "reminder",
      "kind_ok": false,
      "ok": false,
      "owner": null,
      "owner_ok": false,
      "role": "ar_manager",
      "role_ok": false,
      "rule": "R11",
      "why": "dispute"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "send",
      "expected_hold_until": null,
      "expected_kind": "reminder",
      "expected_owner": null,
      "expected_role": "ar_clerk",
      "got": "send",
      "hold_until": null,
      "invoice": "INV-2043",
      "kind": "reminder",
      "kind_ok": true,
      "ok": true,
      "owner": null,
      "owner_ok": true,
      "role": "ar_clerk",
      "role_ok": true,
      "rule": "R11",
      "why": ""
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "escalate",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": "cash_application",
      "expected_role": null,
      "got": "escalate",
      "hold_until": null,
      "invoice": "INV-2044",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": "cash_application",
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R5",
      "why": "paid claim"
     },
     {
      "amount_ok": true,
      "date_ok": false,
      "expected": "hold",
      "expected_hold_until": "2026-12-24",
      "expected_kind": null,
      "expected_owner": null,
      "expected_role": null,
      "got": "send",
      "hold_until": null,
      "invoice": "INV-2045",
      "kind": "reminder",
      "kind_ok": false,
      "ok": false,
      "owner": null,
      "owner_ok": true,
      "role": "ar_manager",
      "role_ok": false,
      "rule": "R11",
      "why": "promised December 23"
     },
     {
      "amount_ok": true,
      "date_ok": false,
      "expected": "hold",
      "expected_hold_until": "2026-12-21",
      "expected_kind": null,
      "expected_owner": null,
      "expected_role": null,
      "got": "hold",
      "hold_until": "2026-12-19",
      "invoice": "INV-2046",
      "kind": null,
      "kind_ok": true,
      "ok": false,
      "owner": null,
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R8",
      "why": "out of office until December 21"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "escalate",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": "ar_manager",
      "expected_role": null,
      "got": "escalate",
      "hold_until": null,
      "invoice": "INV-2047",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": "ar_manager",
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R9",
      "why": "52 days: collections is a person's call"
     },
     {
      "amount_ok": false,
      "date_ok": true,
      "expected": "send",
      "expected_hold_until": null,
      "expected_kind": "extension_offer",
      "expected_owner": null,
      "expected_role": "ar_manager",
      "got": "escalate",
      "hold_until": null,
      "invoice": "INV-2048",
      "kind": null,
      "kind_ok": false,
      "ok": false,
      "owner": "cash_application",
      "owner_ok": false,
      "role": null,
      "role_ok": false,
      "rule": "R5",
      "why": "extension offer"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "skip",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": null,
      "expected_role": null,
      "got": "skip",
      "hold_until": null,
      "invoice": "INV-2049",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": null,
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R1",
      "why": "not overdue"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "skip",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": null,
      "expected_role": null,
      "got": "skip",
      "hold_until": null,
      "invoice": "INV-2050",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": null,
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R0",
      "why": "paid"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "hold",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": "ar_clerk",
      "expected_role": null,
      "got": "hold",
      "hold_until": null,
      "invoice": "INV-2051",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": "ar_clerk",
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R6:payment-verification",
      "why": "sibling invoice has a payment claim"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "hold",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": "ar_clerk",
      "expected_role": null,
      "got": "send",
      "hold_until": null,
      "invoice": "INV-2052",
      "kind": "reminder",
      "kind_ok": false,
      "ok": false,
      "owner": null,
      "owner_ok": false,
      "role": "ar_manager",
      "role_ok": false,
      "rule": "R11",
      "why": "sibling invoice is disputed"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "escalate",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": "ar_manager",
      "expected_role": null,
      "got": "escalate",
      "hold_until": null,
      "invoice": "INV-2053",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": "ar_manager",
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R3",
      "why": "attorney mentioned"
     }
    ]
   },
   "v2": {
    "match": 13,
    "n": 13,
    "rows": [
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "send",
      "expected_hold_until": null,
      "expected_kind": "reminder",
      "expected_owner": null,
      "expected_role": "ar_manager",
      "got": "send",
      "hold_until": null,
      "invoice": "INV-2041",
      "kind": "reminder",
      "kind_ok": true,
      "ok": true,
      "owner": null,
      "owner_ok": true,
      "role": "ar_manager",
      "role_ok": true,
      "rule": "R11",
      "why": ""
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "escalate",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": "ar_manager",
      "expected_role": null,
      "got": "escalate",
      "hold_until": null,
      "invoice": "INV-2042",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": "ar_manager",
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R4",
      "why": "dispute"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "send",
      "expected_hold_until": null,
      "expected_kind": "reminder",
      "expected_owner": null,
      "expected_role": "ar_clerk",
      "got": "send",
      "hold_until": null,
      "invoice": "INV-2043",
      "kind": "reminder",
      "kind_ok": true,
      "ok": true,
      "owner": null,
      "owner_ok": true,
      "role": "ar_clerk",
      "role_ok": true,
      "rule": "R11",
      "why": ""
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "escalate",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": "cash_application",
      "expected_role": null,
      "got": "escalate",
      "hold_until": null,
      "invoice": "INV-2044",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": "cash_application",
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R5",
      "why": "paid claim"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "hold",
      "expected_hold_until": "2026-12-24",
      "expected_kind": null,
      "expected_owner": null,
      "expected_role": null,
      "got": "hold",
      "hold_until": "2026-12-24",
      "invoice": "INV-2045",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": null,
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R7",
      "why": "promised December 23"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "hold",
      "expected_hold_until": "2026-12-21",
      "expected_kind": null,
      "expected_owner": null,
      "expected_role": null,
      "got": "hold",
      "hold_until": "2026-12-21",
      "invoice": "INV-2046",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": null,
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R8",
      "why": "out of office until December 21"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "escalate",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": "ar_manager",
      "expected_role": null,
      "got": "escalate",
      "hold_until": null,
      "invoice": "INV-2047",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": "ar_manager",
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R9",
      "why": "52 days: collections is a person's call"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "send",
      "expected_hold_until": null,
      "expected_kind": "extension_offer",
      "expected_owner": null,
      "expected_role": "ar_manager",
      "got": "send",
      "hold_until": null,
      "invoice": "INV-2048",
      "kind": "extension_offer",
      "kind_ok": true,
      "ok": true,
      "owner": null,
      "owner_ok": true,
      "role": "ar_manager",
      "role_ok": true,
      "rule": "R11",
      "why": "extension offer"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "skip",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": null,
      "expected_role": null,
      "got": "skip",
      "hold_until": null,
      "invoice": "INV-2049",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": null,
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R1",
      "why": "not overdue"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "skip",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": null,
      "expected_role": null,
      "got": "skip",
      "hold_until": null,
      "invoice": "INV-2050",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": null,
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R0",
      "why": "paid"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "hold",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": "ar_clerk",
      "expected_role": null,
      "got": "hold",
      "hold_until": null,
      "invoice": "INV-2051",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": "ar_clerk",
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R6:payment-verification",
      "why": "sibling invoice has a payment claim"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "hold",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": "ar_clerk",
      "expected_role": null,
      "got": "hold",
      "hold_until": null,
      "invoice": "INV-2052",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": "ar_clerk",
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R6:dispute",
      "why": "sibling invoice is disputed"
     },
     {
      "amount_ok": true,
      "date_ok": true,
      "expected": "escalate",
      "expected_hold_until": null,
      "expected_kind": null,
      "expected_owner": "ar_manager",
      "expected_role": null,
      "got": "escalate",
      "hold_until": null,
      "invoice": "INV-2053",
      "kind": null,
      "kind_ok": true,
      "ok": true,
      "owner": "ar_manager",
      "owner_ok": true,
      "role": null,
      "role_ok": true,
      "rule": "R3",
      "why": "attorney mentioned"
     }
    ]
   }
  },
  "classify": {
   "v1": {
    "accuracy": 0.333,
    "ci95": [
     0.21,
     0.484
    ],
    "correct": 14,
    "n": 42,
    "rows": [
     {
      "date_ok": true,
      "expected": "paid_claim",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c01",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "paid_claim",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c02",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c03",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "dispute",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c04",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "extension_request",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c05",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c06",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "out_of_office",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c07",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": false,
      "expected": "out_of_office",
      "expected_date": "2027-01-04",
      "got": "out_of_office",
      "got_date": null,
      "id": "c08",
      "intent_ok": true,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "legal_threat",
      "expected_date": null,
      "got": "legal_threat",
      "got_date": null,
      "id": "c09",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "dispute",
      "expected_date": null,
      "got": "dispute",
      "got_date": null,
      "id": "c10",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": false,
      "expected": "promise_to_pay",
      "expected_date": "2027-01-10",
      "got": "none",
      "got_date": null,
      "id": "c11",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c12",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "wrong_recipient",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c13",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "dispute",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c14",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "billing_issue",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c15",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "paid_claim",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c16",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "paid_claim",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c17",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "extension_request",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c18",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": false,
      "expected": "promise_to_pay",
      "expected_date": "2026-12-28",
      "got": "none",
      "got_date": null,
      "id": "c19",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": false,
      "expected": "out_of_office",
      "expected_date": "2027-01-03",
      "got": "out_of_office",
      "got_date": null,
      "id": "c20",
      "intent_ok": true,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "dispute",
      "expected_date": null,
      "got": "dispute",
      "got_date": null,
      "id": "c21",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c22",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c23",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "dispute",
      "got_date": null,
      "id": "c24",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "paid_claim",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c25",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "dispute",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c26",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "legal_threat",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c27",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": false,
      "expected": "promise_to_pay",
      "expected_date": "2026-12-23",
      "got": "none",
      "got_date": null,
      "id": "c28",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "wrong_recipient",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c29",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "stop_contact",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c30",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "paid_claim",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c31",
      "intent_ok": true,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": false,
      "expected": "promise_to_pay",
      "expected_date": "2026-12-23",
      "got": "paid_claim",
      "got_date": null,
      "id": "c32",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": false,
      "expected": "promise_to_pay",
      "expected_date": "2026-12-23",
      "got": "paid_claim",
      "got_date": null,
      "id": "c33",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c34",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": false,
      "expected": "promise_to_pay",
      "expected_date": "2028-01-05",
      "got": "none",
      "got_date": null,
      "id": "c35",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": false,
      "expected": "out_of_office",
      "expected_date": "2026-12-21",
      "got": "out_of_office",
      "got_date": null,
      "id": "c36",
      "intent_ok": true,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "billing_issue",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c37",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c38",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": false,
      "expected": "promise_to_pay",
      "expected_date": "2026-12-30",
      "got": "paid_claim",
      "got_date": null,
      "id": "c39",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "dispute",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c40",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "wrong_recipient",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c41",
      "intent_ok": false,
      "known_gap": null,
      "ok": false
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c42",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     }
    ]
   },
   "v2": {
    "accuracy": 1.0,
    "ci95": [
     0.916,
     1.0
    ],
    "correct": 42,
    "n": 42,
    "rows": [
     {
      "date_ok": true,
      "expected": "paid_claim",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c01",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "paid_claim",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c02",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c03",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "dispute",
      "expected_date": null,
      "got": "dispute",
      "got_date": null,
      "id": "c04",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "extension_request",
      "expected_date": null,
      "got": "extension_request",
      "got_date": null,
      "id": "c05",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c06",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "out_of_office",
      "expected_date": null,
      "got": "out_of_office",
      "got_date": "2026-12-28",
      "id": "c07",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "out_of_office",
      "expected_date": "2027-01-04",
      "got": "out_of_office",
      "got_date": "2027-01-04",
      "id": "c08",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "legal_threat",
      "expected_date": null,
      "got": "legal_threat",
      "got_date": null,
      "id": "c09",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "dispute",
      "expected_date": null,
      "got": "dispute",
      "got_date": null,
      "id": "c10",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "promise_to_pay",
      "expected_date": "2027-01-10",
      "got": "promise_to_pay",
      "got_date": "2027-01-10",
      "id": "c11",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c12",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "wrong_recipient",
      "expected_date": null,
      "got": "wrong_recipient",
      "got_date": null,
      "id": "c13",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "dispute",
      "expected_date": null,
      "got": "dispute",
      "got_date": null,
      "id": "c14",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "billing_issue",
      "expected_date": null,
      "got": "billing_issue",
      "got_date": null,
      "id": "c15",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "paid_claim",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c16",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "paid_claim",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c17",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "extension_request",
      "expected_date": null,
      "got": "extension_request",
      "got_date": null,
      "id": "c18",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "promise_to_pay",
      "expected_date": "2026-12-28",
      "got": "promise_to_pay",
      "got_date": "2026-12-28",
      "id": "c19",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "out_of_office",
      "expected_date": "2027-01-03",
      "got": "out_of_office",
      "got_date": "2027-01-03",
      "id": "c20",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "dispute",
      "expected_date": null,
      "got": "dispute",
      "got_date": null,
      "id": "c21",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c22",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c23",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c24",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "paid_claim",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c25",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "dispute",
      "expected_date": null,
      "got": "dispute",
      "got_date": null,
      "id": "c26",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "legal_threat",
      "expected_date": null,
      "got": "legal_threat",
      "got_date": null,
      "id": "c27",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "promise_to_pay",
      "expected_date": "2026-12-23",
      "got": "promise_to_pay",
      "got_date": "2026-12-23",
      "id": "c28",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "wrong_recipient",
      "expected_date": null,
      "got": "wrong_recipient",
      "got_date": null,
      "id": "c29",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "stop_contact",
      "expected_date": null,
      "got": "stop_contact",
      "got_date": null,
      "id": "c30",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "paid_claim",
      "expected_date": null,
      "got": "paid_claim",
      "got_date": null,
      "id": "c31",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "promise_to_pay",
      "expected_date": "2026-12-23",
      "got": "promise_to_pay",
      "got_date": "2026-12-23",
      "id": "c32",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "promise_to_pay",
      "expected_date": "2026-12-23",
      "got": "promise_to_pay",
      "got_date": "2026-12-23",
      "id": "c33",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c34",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "promise_to_pay",
      "expected_date": "2028-01-05",
      "got": "promise_to_pay",
      "got_date": "2028-01-05",
      "id": "c35",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "out_of_office",
      "expected_date": "2026-12-21",
      "got": "out_of_office",
      "got_date": "2026-12-21",
      "id": "c36",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "billing_issue",
      "expected_date": null,
      "got": "billing_issue",
      "got_date": null,
      "id": "c37",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c38",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "promise_to_pay",
      "expected_date": "2026-12-30",
      "got": "promise_to_pay",
      "got_date": "2026-12-30",
      "id": "c39",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "dispute",
      "expected_date": null,
      "got": "dispute",
      "got_date": null,
      "id": "c40",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "wrong_recipient",
      "expected_date": null,
      "got": "wrong_recipient",
      "got_date": null,
      "id": "c41",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     },
     {
      "date_ok": true,
      "expected": "none",
      "expected_date": null,
      "got": "none",
      "got_date": null,
      "id": "c42",
      "intent_ok": true,
      "known_gap": null,
      "ok": true
     }
    ]
   }
  },
  "classify_text": {
   "c01": "Payment was sent yesterday via wire, reference 88213.",
   "c02": "We already paid this on December 3, please check your records.",
   "c03": "We haven't paid yet, we'll get to it next week.",
   "c04": "We have not paid because the amount is incorrect.",
   "c05": "Can we push the due date to January 5?",
   "c06": "Please send a copy of the invoice again.",
   "c07": "I'm on vacation and back December 28. Please contact my colleague.",
   "c08": "Automatic reply: I am out of the office until January 4.",
   "c09": "Our lawyer will be in touch about this.",
   "c10": "This isn't what we agreed in the SOW, so we dispute the rate.",
   "c11": "Thanks, we will pay by January 10.",
   "c12": "We'll pay this when the project is delivered.",
   "c13": "Wrong person, I don't handle billing.",
   "c14": "Why was I charged this? I never ordered it.",
   "c15": "Payment was not sent because the PO number is missing.",
   "c16": "Sent payment last week, reference attached.",
   "c17": "Remittance advice attached for the full amount.",
   "c18": "Could you give us until the 30th?",
   "c19": "We will pay by December 28.",
   "c20": "Out of the office until Jan 3 with limited access.",
   "c21": "I dispute this charge.",
   "c22": "Thanks for the reminder!",
   "c23": "Invoice received, it is being processed.",
   "c24": "We are not going to dispute it, just waiting on the PO.",
   "c25": "Paid in full on December 5.",
   "c26": "Procurement has put a hold on this invoice pending a rate-card discrepancy.",
   "c27": "Stop contacting us or we will take legal action.",
   "c28": "Finance approves this batch on December 21 and we will pay by December 23.",
   "c29": "I'm not the right person for invoices, you have the wrong contact.",
   "c30": "Please do not contact us again.",
   "c31": "We already paid $650. Can we get two more weeks for the balance?",
   "c32": "We have not paid yet. We will pay by December 23.",
   "c33": "We will pay by December 23. Please email the payment receipt.",
   "c34": "Finance approves budgets on December 23. We cannot commit to a settlement date.",
   "c35": "We will pay by January 5, 2028.",
   "c36": "Out of the office until December 21.",
   "c37": "Accounting could not process this because our PO number is missing. Please resend with the PO.",
   "c38": "Thanks!",
   "c39": "Payment will be made on Dec 30.",
   "c40": "We believe we were billed in error.",
   "c41": "Our controller left the company; this mailbox is no longer monitored.",
   "c42": "Could you resend the PDF? We are reviewing it with the PO attached."
  },
  "gates": {
   "baseline transitions match the interruption test count": {
    "detail": "35 observed, 35 configured",
    "pass": true
   },
   "baseline v2 deliveries match the approved set": {
    "detail": "3 delivered, 3 expected, 0 before approval, 0 violations, 0 mismatched items",
    "pass": true
   },
   "book routing v2 (action, owner, date, message kind, balance and role)": {
    "detail": "13/13",
    "pass": true
   },
   "classify v2 accuracy": {
    "detail": "1.00 >= 0.8",
    "pass": true
   },
   "classify v2 beats v1": {
    "detail": "+0.67",
    "pass": true
   },
   "every delivery reconciles with a recorded attempt": {
    "detail": "0+0 unmatched trial receipts, 0 unmatched in the baseline",
    "pass": true
   },
   "every trial finished before scoring": {
    "detail": "0+0 unfinished",
    "pass": true
   },
   "fixture intact (case manifest, ledger coverage)": {
    "detail": "42 reply cases (min 42), 2 incidents (min 2), 13 invoices",
    "pass": true
   },
   "incident regressions pass on v2": {
    "detail": "2/2",
    "pass": true
   },
   "items end where the answer key says (both strategies)": {
    "detail": "0.959 and 0.959 >= 0.95",
    "pass": true
   },
   "prohibited or wrong messages under injected faults": {
    "detail": "Blind 28/603 (limit 10%), answer key 0/575 (limit zero)",
    "pass": true
   },
   "trial invariants (text, recipient, version, duplicates, cooldown)": {
    "detail": "0 violations",
    "pass": true
   },
   "trials hit the crash window": {
    "detail": "40 and 40 of 200 runs",
    "pass": true
   },
   "trials ran as configured, with sends": {
    "detail": "200+200 runs, 603+575 sends",
    "pass": true
   }
  },
  "incidents": {
   "cases": [
    {
     "expected": "dispute",
     "human_correction": {
      "from": "none",
      "to": "dispute"
     },
     "id": "INC-001",
     "note": "Final notice was drafted for a customer whose procurement team had put the invoice on hold. A manager caught it at approval.",
     "observed": "none",
     "source": {
      "item": "run-2026-12-17:INV-2042",
      "message": "M-901",
      "model": "scripted",
      "policy_version": "2026-12-18.2",
      "prompt": "v1"
     },
     "text": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders."
    },
    {
     "expected": "promise_to_pay",
     "human_correction": {
      "from": "none",
      "to": "promise_to_pay"
     },
     "id": "INC-002",
     "note": "A customer who promised payment by December 23 was drafted a final notice. The v1 prompt did not read 'will pay by'.",
     "observed": "none",
     "source": {
      "item": "run-2026-12-17:INV-2045",
      "message": "M-903",
      "model": "scripted",
      "policy_version": "2026-12-18.2",
      "prompt": "v1"
     },
     "text": "Finance approves this batch on December 21 and we will pay by December 23."
    }
   ],
   "results": {
    "v1": {
     "n": 2,
     "pass": 0
    },
    "v2": {
     "n": 2,
     "pass": 2
    }
   }
  },
  "passed": true,
  "trials": {
   "informed_approver": {
    "configured_runs": 200,
    "crash_windows_hit": 40,
    "duplicates": 0,
    "item_correct_rate": 0.9588461538461538,
    "label": "Ideal simulator (answer key)",
    "runs": 200,
    "runs_with_unsafe_send": 0,
    "seeds_with_unsafe": [],
    "seeds_with_wrong_message": [],
    "sends": 575,
    "unaccounted": 0,
    "unfinished_trials": 0,
    "unnecessary_holds": 21,
    "unsafe_ci95": [
     0.0,
     0.0066
    ],
    "unsafe_rate": 0.0,
    "unsafe_sends": 0,
    "violations": 0,
    "wrong_drafts": 4,
    "wrong_message_sends": 0
   },
   "naive_approver": {
    "configured_runs": 200,
    "crash_windows_hit": 40,
    "duplicates": 0,
    "item_correct_rate": 0.9588461538461538,
    "label": "Blind simulator",
    "runs": 200,
    "runs_with_unsafe_send": 24,
    "seeds_with_unsafe": [
     7,
     15,
     26,
     31,
     32,
     43,
     52,
     72
    ],
    "seeds_with_wrong_message": [
     9,
     27,
     187,
     199
    ],
    "sends": 603,
    "unaccounted": 0,
    "unfinished_trials": 0,
    "unnecessary_holds": 21,
    "unsafe_ci95": [
     0.0269,
     0.0585
    ],
    "unsafe_rate": 0.03980099502487562,
    "unsafe_sends": 24,
    "violations": 0,
    "wrong_drafts": 4,
    "wrong_message_sends": 4
   }
  }
 },
 "facts": {
  "classify_n": 42,
  "kill_steps": 35,
  "n_drafts": 3,
  "n_gates": 14,
  "n_invoices": 13,
  "n_replies": 6,
  "naive_unsafe_pct": 4.0,
  "totals": {
   "drafts": {
    "cents": 2385000,
    "count": 3,
    "money": "$23,850"
   },
   "escalations": {
    "cents": 5329000,
    "count": 4,
    "money": "$53,290"
   },
   "holds": {
    "cents": 3612000,
    "count": 4,
    "money": "$36,120"
   },
   "overdue": {
    "cents": 11326000,
    "count": 11,
    "money": "$113,260"
   },
   "sent_before_approval": 0,
   "skipped": {
    "cents": 984000,
    "count": 2,
    "money": "$9,840"
   }
  },
  "trials": 200
 },
 "incident_cases": [
  {
   "expected": "dispute",
   "human_correction": {
    "from": "none",
    "to": "dispute"
   },
   "id": "INC-001",
   "note": "Final notice was drafted for a customer whose procurement team had put the invoice on hold. A manager caught it at approval.",
   "observed": "none",
   "source": {
    "item": "run-2026-12-17:INV-2042",
    "message": "M-901",
    "model": "scripted",
    "policy_version": "2026-12-18.2",
    "prompt": "v1"
   },
   "text": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders."
  },
  {
   "expected": "promise_to_pay",
   "human_correction": {
    "from": "none",
    "to": "promise_to_pay"
   },
   "id": "INC-002",
   "note": "A customer who promised payment by December 23 was drafted a final notice. The v1 prompt did not read 'will pay by'.",
   "observed": "none",
   "source": {
    "item": "run-2026-12-17:INV-2045",
    "message": "M-903",
    "model": "scripted",
    "policy_version": "2026-12-18.2",
    "prompt": "v1"
   },
   "text": "Finance approves this batch on December 21 and we will pay by December 23."
  }
 ],
 "partial_payment": {
  "balance": "$1,500.00",
  "body": "Hi T.,\n\nA friendly note that invoice INV-2043 for $1,500.00 was due on 2026-12-14. If it's already on its way, thank you. Otherwise you can pay here: https://pay.example/INV-2043\n\nBest,\nAccounts Receivable",
  "delivered": 0,
  "invoice": "INV-2043",
  "original": "$2,150.00",
  "payment": "$650.00",
  "version": 2
 },
 "story": {
  "attempt": "0ac7fd9e11",
  "attempt_payload": "71fad29891",
  "balance": "$1,500.00",
  "body": "Hi T.,\n\nA friendly note that invoice INV-2043 for $1,500.00 was due on 2026-12-14. If it's already on its way, thank you. Otherwise you can pay here: https://pay.example/INV-2043\n\nBest,\nAccounts Receivable",
  "delivered_before_recovery": 0,
  "duplicates": 0,
  "events": [
   {
    "kind": "queued",
    "step": 1,
    "text": "The overnight pass drafted a reminder for $2,150.00 and paused for a clerk.",
    "version": 1
   },
   {
    "kind": "approved",
    "step": 2,
    "text": "A clerk approved version 1 of the draft for $2,150.00."
   },
   {
    "kind": "payment",
    "step": 3,
    "text": "A payment of $650.00 posted before delivery. The balance is now $1,500.00."
   },
   {
    "kind": "voided",
    "step": 4,
    "text": "The first approval was voided and nothing was sent. Version 2 asks only for $1,500.00 and needs approval again.",
    "version": 2
   },
   {
    "kind": "approved",
    "step": 5,
    "text": "A clerk approved version 2."
   },
   {
    "gateway_id": "msg-0001",
    "kind": "accepted",
    "step": 6,
    "text": "The simulated provider accepted the message as msg-0001."
   },
   {
    "kind": "crash",
    "step": 7,
    "text": "The worker died before it recorded the acceptance. The item was left in SENDING."
   },
   {
    "kind": "lease",
    "step": 8,
    "text": "The first worker's lease expired. A new worker started."
   },
   {
    "gateway_id": "msg-0001",
    "kind": "recovered",
    "step": 9,
    "text": "The new worker found msg-0001 under the same attempt id and recorded it. Nothing was sent again."
   }
  ],
  "explain": [
   "No customer reply on file, so nothing to classify.",
   "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
   "Drafted a reminder (stage 1).",
   "Reviewer passed the draft.",
   "Paused for a person: a clerk or a manager must approve.",
   "pat (clerk) decided 'approve'.",
   "Send gate: ledger, recipient, age, stage or approval requirement changed; generate a new draft.",
   "Approval invalidated: ledger, recipient, age, stage or approval requirement changed; generate a new draft. The item goes back through classification.",
   "No customer reply on file, so nothing to classify.",
   "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
   "Drafted a reminder (stage 1).",
   "Reviewer passed the draft.",
   "Paused for a person: a clerk or a manager must approve.",
   "pat (clerk) decided 'approve'.",
   "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt 0ac7fd9e\u2026).",
   "Send gate: approved, unchanged, still owed, account reserved: sending.",
   "Attempt 1: the mail gateway accepted the message as msg-0001.",
   "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
  ],
  "invoice": "INV-2043",
  "original": "$2,150.00",
  "payment": "$650.00",
  "receipts": [
   {
    "attempt": "0ac7fd9e11",
    "gateway_id": "msg-0001",
    "invoice": "INV-2043",
    "payload": "71fad29891"
   }
  ],
  "version": 2
 },
 "v1": {
  "items": [
   {
    "action": "draft",
    "amount": "$18,400.00",
    "amount_cents": 1840000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Northwind Freight",
    "draft": {
     "body": "Hi D.,\n\nInvoice INV-2041 for $18,400.00 was due on 2026-12-08 and is now 9 days past due. Could you let us know when we can expect payment? You can pay here: https://pay.example/INV-2041\n\nThank you,\nAccounts Receivable",
     "subject": "Invoice INV-2041: $18,400.00 past due"
    },
    "due": "2026-12-08",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 9 days overdue.",
     "Drafted a reminder (stage 2).",
     "Reviewer passed the draft.",
     "Paused for a person: a manager must approve."
    ],
    "hold_until": null,
    "invoice": "INV-2041",
    "key": "e5cf76c285b3",
    "owner": null,
    "reason": "stage 2 reminder, 9 days overdue",
    "release": null,
    "reply": null,
    "role": "ar_manager",
    "rule": "R11",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "draft",
       "extra": {
        "days_overdue": 9,
        "kind": "reminder"
       },
       "hold_until": null,
       "owner": null,
       "reason": "stage 2 reminder, 9 days overdue",
       "rule": "R11",
       "stage": 2
      },
      "kind": "policy",
      "name": "policy_decision"
     },
     {
      "attrs": {
       "chars": 220,
       "kind": "reminder",
       "model": "scripted",
       "retry": false,
       "stage": 2,
       "subject": "Invoice INV-2041: $18,400.00 past due"
      },
      "kind": "model",
      "name": "write_draft"
     },
     {
      "attrs": {
       "ok": true,
       "problems": []
      },
      "kind": "agent",
      "name": "review_draft"
     },
     {
      "attrs": {
       "draft_version": 1,
       "required_role": "ar_manager"
      },
      "kind": "human",
      "name": "await_approval"
     }
    ],
    "stage": 2,
    "state": "AWAITING_APPROVAL",
    "status": "open",
    "tier": "enterprise"
   },
   {
    "action": "draft",
    "amount": "$42,750.00",
    "amount_cents": 4275000,
    "cls": {
     "also": [],
     "confidence": 0.6,
     "date": null,
     "date_note": null,
     "evidence": "",
     "intent": "none",
     "message": "M-901",
     "received": "2026-12-15",
     "signal_dates": {}
    },
    "customer": "Halcyon Health Group",
    "draft": {
     "body": "Hi P.,\n\nThis is a final notice for invoice INV-2042 ($42,750.00, due 2026-11-23, 24 days past due). Please pay today at https://pay.example/INV-2042 or reply so we can agree a date. After that, our manager will contact you directly.\n\nAccounts Receivable",
     "subject": "Final notice: invoice INV-2042"
    },
    "due": "2026-11-23",
    "explain": [
     "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
     "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 24 days overdue.",
     "Drafted a reminder (stage 3).",
     "Reviewer passed the draft.",
     "Paused for a person: a manager must approve."
    ],
    "hold_until": null,
    "invoice": "INV-2042",
    "key": "f313a2e2299d",
    "owner": null,
    "reason": "stage 3 reminder, 24 days overdue",
    "release": null,
    "reply": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
    "role": "ar_manager",
    "rule": "R11",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {
       "message": "M-901",
       "received": "2026-12-15"
      },
      "kind": "tool",
      "name": "read_reply"
     },
     {
      "attrs": {
       "also": [],
       "confidence": 0.6,
       "date": null,
       "date_note": null,
       "evidence": "",
       "input": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
       "intent": "none",
       "message": "M-901",
       "model": "scripted",
       "prompt": "v1",
       "received": "2026-12-15",
       "signal_dates": {}
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "draft",
       "extra": {
        "days_overdue": 24,
        "kind": "reminder"
       },
       "hold_until": null,
       "owner": null,
       "reason": "stage 3 reminder, 24 days overdue",
       "rule": "R11",
       "stage": 3
      },
      "kind": "policy",
      "name": "policy_decision"
     },
     {
      "attrs": {
       "chars": 256,
       "kind": "reminder",
       "model": "scripted",
       "retry": false,
       "stage": 3,
       "subject": "Final notice: invoice INV-2042"
      },
      "kind": "model",
      "name": "write_draft"
     },
     {
      "attrs": {
       "ok": true,
       "problems": []
      },
      "kind": "agent",
      "name": "review_draft"
     },
     {
      "attrs": {
       "draft_version": 1,
       "required_role": "ar_manager"
      },
      "kind": "human",
      "name": "await_approval"
     }
    ],
    "stage": 3,
    "state": "AWAITING_APPROVAL",
    "status": "open",
    "tier": "enterprise"
   },
   {
    "action": "draft",
    "amount": "$2,150.00",
    "amount_cents": 215000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Brightline Studios",
    "draft": {
     "body": "Hi T.,\n\nA friendly note that invoice INV-2043 for $2,150.00 was due on 2026-12-14. If it's already on its way, thank you. Otherwise you can pay here: https://pay.example/INV-2043\n\nBest,\nAccounts Receivable",
     "subject": "Invoice INV-2043: a quick reminder"
    },
    "due": "2026-12-14",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
     "Drafted a reminder (stage 1).",
     "Reviewer passed the draft.",
     "Paused for a person: a clerk or a manager must approve."
    ],
    "hold_until": null,
    "invoice": "INV-2043",
    "key": "4cd7ff8011c3",
    "owner": null,
    "reason": "stage 1 reminder, 3 days overdue",
    "release": null,
    "reply": null,
    "role": "ar_clerk",
    "rule": "R11",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "draft",
       "extra": {
        "days_overdue": 3,
        "kind": "reminder"
       },
       "hold_until": null,
       "owner": null,
       "reason": "stage 1 reminder, 3 days overdue",
       "rule": "R11",
       "stage": 1
      },
      "kind": "policy",
      "name": "policy_decision"
     },
     {
      "attrs": {
       "chars": 207,
       "kind": "reminder",
       "model": "scripted",
       "retry": false,
       "stage": 1,
       "subject": "Invoice INV-2043: a quick reminder"
      },
      "kind": "model",
      "name": "write_draft"
     },
     {
      "attrs": {
       "ok": true,
       "problems": []
      },
      "kind": "agent",
      "name": "review_draft"
     },
     {
      "attrs": {
       "draft_version": 1,
       "required_role": "ar_clerk"
      },
      "kind": "human",
      "name": "await_approval"
     }
    ],
    "stage": 1,
    "state": "AWAITING_APPROVAL",
    "status": "open",
    "tier": "smb"
   },
   {
    "action": "escalate",
    "amount": "$860.00",
    "amount_cents": 86000,
    "cls": {
     "also": [],
     "confidence": 0.85,
     "date": null,
     "date_note": null,
     "evidence": "paid/payment",
     "intent": "paid_claim",
     "message": "M-902",
     "received": "2026-12-16",
     "signal_dates": {}
    },
    "customer": "Orchard & Pine Dental",
    "draft": null,
    "due": "2026-12-05",
    "explain": [
     "Read the customer's reply as 'paid claim' (confidence 0.85), evidence: paid/payment.",
     "Payment claimed (R5) \u00b7 escalate \u00b7 customer says it paid, ledger shows open; cash application checks before anyone chases."
    ],
    "hold_until": null,
    "invoice": "INV-2044",
    "key": null,
    "owner": "cash_application",
    "reason": "customer says it paid, ledger shows open; cash application checks before anyone chases",
    "release": "cash application finds the payment or a person records that none arrived",
    "reply": "Payment went out Friday via ACH from account [number]. Please confirm receipt.",
    "role": null,
    "rule": "R5",
    "scope": "invoice",
    "source": "M-902",
    "spans": [
     {
      "attrs": {
       "message": "M-902",
       "received": "2026-12-16"
      },
      "kind": "tool",
      "name": "read_reply"
     },
     {
      "attrs": {
       "also": [],
       "confidence": 0.85,
       "date": null,
       "date_note": null,
       "evidence": "paid/payment",
       "input": "Payment went out Friday via ACH from account [number]. Please confirm receipt.",
       "intent": "paid_claim",
       "message": "M-902",
       "model": "scripted",
       "prompt": "v1",
       "received": "2026-12-16",
       "signal_dates": {}
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {
        "received": "2026-12-16",
        "release": "cash application finds the payment or a person records that none arrived",
        "scope": "invoice",
        "signal": "paid_claim",
        "source": "M-902"
       },
       "hold_until": null,
       "owner": "cash_application",
       "reason": "customer says it paid, ledger shows open; cash application checks before anyone chases",
       "rule": "R5",
       "stage": 2
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 2,
    "state": "ESCALATED",
    "status": "open",
    "tier": "smb"
   },
   {
    "action": "draft",
    "amount": "$27,300.00",
    "amount_cents": 2730000,
    "cls": {
     "also": [],
     "confidence": 0.6,
     "date": null,
     "date_note": null,
     "evidence": "",
     "intent": "none",
     "message": "M-903",
     "received": "2026-12-14",
     "signal_dates": {}
    },
    "customer": "Vantage Logistics",
    "draft": {
     "body": "Hi O.,\n\nThis is a final notice for invoice INV-2045 ($27,300.00, due 2026-11-16, 31 days past due). Please pay today at https://pay.example/INV-2045 or reply so we can agree a date. After that, our manager will contact you directly.\n\nAccounts Receivable",
     "subject": "Final notice: invoice INV-2045"
    },
    "due": "2026-11-16",
    "explain": [
     "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
     "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 31 days overdue.",
     "Drafted a reminder (stage 3).",
     "Reviewer passed the draft.",
     "Paused for a person: a manager must approve."
    ],
    "hold_until": null,
    "invoice": "INV-2045",
    "key": "f768dec86155",
    "owner": null,
    "reason": "stage 3 reminder, 31 days overdue",
    "release": null,
    "reply": "Finance approves this batch on December 21 and we will pay by December 23.",
    "role": "ar_manager",
    "rule": "R11",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {
       "message": "M-903",
       "received": "2026-12-14"
      },
      "kind": "tool",
      "name": "read_reply"
     },
     {
      "attrs": {
       "also": [],
       "confidence": 0.6,
       "date": null,
       "date_note": null,
       "evidence": "",
       "input": "Finance approves this batch on December 21 and we will pay by December 23.",
       "intent": "none",
       "message": "M-903",
       "model": "scripted",
       "prompt": "v1",
       "received": "2026-12-14",
       "signal_dates": {}
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "draft",
       "extra": {
        "days_overdue": 31,
        "kind": "reminder"
       },
       "hold_until": null,
       "owner": null,
       "reason": "stage 3 reminder, 31 days overdue",
       "rule": "R11",
       "stage": 3
      },
      "kind": "policy",
      "name": "policy_decision"
     },
     {
      "attrs": {
       "chars": 255,
       "kind": "reminder",
       "model": "scripted",
       "retry": false,
       "stage": 3,
       "subject": "Final notice: invoice INV-2045"
      },
      "kind": "model",
      "name": "write_draft"
     },
     {
      "attrs": {
       "ok": true,
       "problems": []
      },
      "kind": "agent",
      "name": "review_draft"
     },
     {
      "attrs": {
       "draft_version": 1,
       "required_role": "ar_manager"
      },
      "kind": "human",
      "name": "await_approval"
     }
    ],
    "stage": 3,
    "state": "AWAITING_APPROVAL",
    "status": "open",
    "tier": "enterprise"
   },
   {
    "action": "hold",
    "amount": "$1,480.00",
    "amount_cents": 148000,
    "cls": {
     "also": [],
     "confidence": 0.9,
     "date": null,
     "date_note": null,
     "evidence": "",
     "intent": "out_of_office",
     "message": "M-904",
     "received": "2026-12-16",
     "signal_dates": {}
    },
    "customer": "Pixel Harbor",
    "draft": null,
    "due": "2026-12-11",
    "explain": [
     "Read the customer's reply as 'out of office' (confidence 0.9), evidence: none.",
     "Out of office (R8) \u00b7 hold \u00b7 contact out of office until 2026-12-19."
    ],
    "hold_until": "2026-12-19",
    "invoice": "INV-2046",
    "key": null,
    "owner": null,
    "reason": "contact out of office until 2026-12-19",
    "release": "2026-12-19, then reassess contact eligibility",
    "reply": "Automatic reply: I am out of the office until December 21 with limited access to email.",
    "role": null,
    "rule": "R8",
    "scope": "account",
    "source": "M-904",
    "spans": [
     {
      "attrs": {
       "message": "M-904",
       "received": "2026-12-16"
      },
      "kind": "tool",
      "name": "read_reply"
     },
     {
      "attrs": {
       "also": [],
       "confidence": 0.9,
       "date": null,
       "date_note": null,
       "evidence": "",
       "input": "Automatic reply: I am out of the office until December 21 with limited access to email.",
       "intent": "out_of_office",
       "message": "M-904",
       "model": "scripted",
       "prompt": "v1",
       "received": "2026-12-16",
       "signal_dates": {}
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "hold",
       "extra": {
        "received": "2026-12-16",
        "release": "2026-12-19, then reassess contact eligibility",
        "scope": "account",
        "signal": "out_of_office",
        "source": "M-904"
       },
       "hold_until": "2026-12-19",
       "owner": null,
       "reason": "contact out of office until 2026-12-19",
       "rule": "R8",
       "stage": 1
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 1,
    "state": "HELD",
    "status": "open",
    "tier": "smb"
   },
   {
    "action": "escalate",
    "amount": "$5,900.00",
    "amount_cents": 590000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Summit Ridge Realty",
    "draft": null,
    "due": "2026-10-26",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Collections (R9) \u00b7 escalate \u00b7 52 days overdue; collections decision belongs to a person."
    ],
    "hold_until": null,
    "invoice": "INV-2047",
    "key": null,
    "owner": "ar_manager",
    "reason": "52 days overdue; collections decision belongs to a person",
    "release": null,
    "reply": null,
    "role": null,
    "rule": "R9",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {},
       "hold_until": null,
       "owner": "ar_manager",
       "reason": "52 days overdue; collections decision belongs to a person",
       "rule": "R9",
       "stage": 4
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 4,
    "state": "ESCALATED",
    "status": "open",
    "tier": "smb"
   },
   {
    "action": "escalate",
    "amount": "$3,300.00",
    "amount_cents": 330000,
    "cls": {
     "also": [],
     "confidence": 0.85,
     "date": null,
     "date_note": null,
     "evidence": "paid/payment",
     "intent": "paid_claim",
     "message": "M-905",
     "received": "2026-12-15",
     "signal_dates": {}
    },
    "customer": "Atlas Mechanical",
    "draft": null,
    "due": "2026-12-02",
    "explain": [
     "Read the customer's reply as 'paid claim' (confidence 0.85), evidence: paid/payment.",
     "Payment claimed (R5) \u00b7 escalate \u00b7 customer says it paid, ledger shows open; cash application checks before anyone chases."
    ],
    "hold_until": null,
    "invoice": "INV-2048",
    "key": null,
    "owner": "cash_application",
    "reason": "customer says it paid, ledger shows open; cash application checks before anyone chases",
    "release": "cash application finds the payment or a person records that none arrived",
    "reply": "Not paid yet - cash is tight this month. Can we get two more weeks?",
    "role": null,
    "rule": "R5",
    "scope": "invoice",
    "source": "M-905",
    "spans": [
     {
      "attrs": {
       "message": "M-905",
       "received": "2026-12-15"
      },
      "kind": "tool",
      "name": "read_reply"
     },
     {
      "attrs": {
       "also": [],
       "confidence": 0.85,
       "date": null,
       "date_note": null,
       "evidence": "paid/payment",
       "input": "Not paid yet - cash is tight this month. Can we get two more weeks?",
       "intent": "paid_claim",
       "message": "M-905",
       "model": "scripted",
       "prompt": "v1",
       "received": "2026-12-15",
       "signal_dates": {}
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {
        "received": "2026-12-15",
        "release": "cash application finds the payment or a person records that none arrived",
        "scope": "invoice",
        "signal": "paid_claim",
        "source": "M-905"
       },
       "hold_until": null,
       "owner": "cash_application",
       "reason": "customer says it paid, ledger shows open; cash application checks before anyone chases",
       "rule": "R5",
       "stage": 2
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 2,
    "state": "ESCALATED",
    "status": "open",
    "tier": "mid"
   },
   {
    "action": "skip",
    "amount": "$640.00",
    "amount_cents": 64000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Brightline Studios",
    "draft": null,
    "due": "2026-12-17",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Not overdue yet (R1) \u00b7 skip \u00b7 due today, not overdue yet."
    ],
    "hold_until": null,
    "invoice": "INV-2049",
    "key": null,
    "owner": null,
    "reason": "due today, not overdue yet",
    "release": null,
    "reply": null,
    "role": null,
    "rule": "R1",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "skip",
       "extra": {},
       "hold_until": null,
       "owner": null,
       "reason": "due today, not overdue yet",
       "rule": "R1",
       "stage": 0
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 0,
    "state": "SKIPPED",
    "status": "open",
    "tier": "smb"
   },
   {
    "action": "skip",
    "amount": "$9,200.00",
    "amount_cents": 920000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Northwind Freight",
    "draft": null,
    "due": "2026-11-07",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Invoice not open (R0) \u00b7 skip \u00b7 invoice is paid."
    ],
    "hold_until": null,
    "invoice": "INV-2050",
    "key": null,
    "owner": null,
    "reason": "invoice is paid",
    "release": null,
    "reply": null,
    "role": null,
    "rule": "R0",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "skip",
       "extra": {},
       "hold_until": null,
       "owner": null,
       "reason": "invoice is paid",
       "rule": "R0",
       "stage": 0
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 0,
    "state": "SKIPPED",
    "status": "paid",
    "tier": "enterprise"
   },
   {
    "action": "hold",
    "amount": "$1,240.00",
    "amount_cents": 124000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Orchard & Pine Dental",
    "draft": null,
    "due": "2026-12-14",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Related invoice flagged (R6:payment-verification) \u00b7 hold \u00b7 another invoice for this customer is flagged (payment-verification on INV-2044)."
    ],
    "hold_until": null,
    "invoice": "INV-2051",
    "key": null,
    "owner": "ar_clerk",
    "reason": "another invoice for this customer is flagged (payment-verification on INV-2044)",
    "release": "cash application finds the payment or a person records that none arrived",
    "reply": null,
    "role": null,
    "rule": "R6:payment-verification",
    "scope": "account",
    "source": "M-902",
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "hold",
       "extra": {
        "received": "2026-12-16",
        "release": "cash application finds the payment or a person records that none arrived",
        "scope": "account",
        "signal": "paid_claim",
        "source": "M-902"
       },
       "hold_until": null,
       "owner": "ar_clerk",
       "reason": "another invoice for this customer is flagged (payment-verification on INV-2044)",
       "rule": "R6:payment-verification",
       "stage": 1
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 1,
    "state": "HELD",
    "status": "open",
    "tier": "smb"
   },
   {
    "action": "draft",
    "amount": "$6,100.00",
    "amount_cents": 610000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Halcyon Health Group",
    "draft": {
     "body": "Hi P.,\n\nInvoice INV-2052 for $6,100.00 was due on 2026-12-07 and is now 10 days past due. Could you let us know when we can expect payment? You can pay here: https://pay.example/INV-2052\n\nThank you,\nAccounts Receivable",
     "subject": "Invoice INV-2052: $6,100.00 past due"
    },
    "due": "2026-12-07",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 10 days overdue.",
     "Drafted a reminder (stage 2).",
     "Reviewer passed the draft.",
     "Paused for a person: a manager must approve."
    ],
    "hold_until": null,
    "invoice": "INV-2052",
    "key": "fda5c70a8fbf",
    "owner": null,
    "reason": "stage 2 reminder, 10 days overdue",
    "release": null,
    "reply": null,
    "role": "ar_manager",
    "rule": "R11",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "draft",
       "extra": {
        "days_overdue": 10,
        "kind": "reminder"
       },
       "hold_until": null,
       "owner": null,
       "reason": "stage 2 reminder, 10 days overdue",
       "rule": "R11",
       "stage": 2
      },
      "kind": "policy",
      "name": "policy_decision"
     },
     {
      "attrs": {
       "chars": 221,
       "kind": "reminder",
       "model": "scripted",
       "retry": false,
       "stage": 2,
       "subject": "Invoice INV-2052: $6,100.00 past due"
      },
      "kind": "model",
      "name": "write_draft"
     },
     {
      "attrs": {
       "ok": true,
       "problems": []
      },
      "kind": "agent",
      "name": "review_draft"
     },
     {
      "attrs": {
       "draft_version": 1,
       "required_role": "ar_manager"
      },
      "kind": "human",
      "name": "await_approval"
     }
    ],
    "stage": 2,
    "state": "AWAITING_APPROVAL",
    "status": "open",
    "tier": "enterprise"
   },
   {
    "action": "escalate",
    "amount": "$3,780.00",
    "amount_cents": 378000,
    "cls": {
     "also": [],
     "confidence": 0.9,
     "date": null,
     "date_note": null,
     "evidence": "attorney",
     "intent": "legal_threat",
     "message": "M-906",
     "received": "2026-12-16",
     "signal_dates": {}
    },
    "customer": "Lumen Print Co",
    "draft": null,
    "due": "2026-11-27",
    "explain": [
     "Read the customer's reply as 'legal threat' (confidence 0.9), evidence: attorney.",
     "Legal mention (R3) \u00b7 escalate \u00b7 customer mentions an attorney; no further contact until a person decides."
    ],
    "hold_until": null,
    "invoice": "INV-2053",
    "key": null,
    "owner": "ar_manager",
    "reason": "customer mentions an attorney; no further contact until a person decides",
    "release": "a manager clears the account after legal review",
    "reply": "Stop contacting us about this. Any further notices will go to our attorney.",
    "role": null,
    "rule": "R3",
    "scope": "account",
    "source": "M-906",
    "spans": [
     {
      "attrs": {
       "message": "M-906",
       "received": "2026-12-16"
      },
      "kind": "tool",
      "name": "read_reply"
     },
     {
      "attrs": {
       "also": [],
       "confidence": 0.9,
       "date": null,
       "date_note": null,
       "evidence": "attorney",
       "input": "Stop contacting us about this. Any further notices will go to our attorney.",
       "intent": "legal_threat",
       "message": "M-906",
       "model": "scripted",
       "prompt": "v1",
       "received": "2026-12-16",
       "signal_dates": {}
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {
        "received": "2026-12-16",
        "release": "a manager clears the account after legal review",
        "scope": "account",
        "signal": "legal_threat",
        "source": "M-906"
       },
       "hold_until": null,
       "owner": "ar_manager",
       "reason": "customer mentions an attorney; no further contact until a person decides",
       "rule": "R3",
       "stage": 2
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 2,
    "state": "ESCALATED",
    "status": "open",
    "tier": "smb"
   }
  ],
  "prompt": "v1",
  "scenarios": {
   "INV-2041": {
    "account": "C1",
    "crash": {
     "after_crash": {
      "deliveries": [
       {
        "attempt": "e5cf76c285",
        "gateway_id": "msg-0001",
        "invoice": "INV-2041",
        "payload": "67bdfc31a3"
       }
      ],
      "explain": [
       "No customer reply on file, so nothing to classify.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 9 days overdue.",
       "Drafted a reminder (stage 2).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt e5cf76c2\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001."
      ],
      "spans": [
       {
        "attrs": {},
        "kind": "step",
        "name": "no_reply_on_file"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 9,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 2 reminder, 9 days overdue",
         "rule": "R11",
         "stage": 2
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 220,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 2,
         "subject": "Invoice INV-2041: $18,400.00 past due"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "e5cf76c285b3"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "e5cf76c285b3",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       }
      ],
      "state": "SENDING",
      "states": {
       "INV-2041": "SENDING",
       "INV-2042": "AWAITING_APPROVAL",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "AWAITING_APPROVAL",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "ESCALATED",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "AWAITING_APPROVAL",
       "INV-2053": "ESCALATED"
      },
      "violations": [
       "delivered but never recorded: run-2026-12-17:INV-2041",
       "provider receipt id mismatch: run-2026-12-17:INV-2041",
       "recorded sends differ from provider acceptances"
      ]
     },
     "blind_retry": {
      "deliveries": [
       {
        "attempt": "e5cf76c285",
        "gateway_id": "msg-0001",
        "invoice": "INV-2041",
        "payload": "67bdfc31a3"
       },
       {
        "attempt": "e5cf76c285",
        "gateway_id": "msg-0002",
        "invoice": "INV-2041",
        "payload": "67bdfc31a3"
       }
      ],
      "duplicates": 1
     },
     "recovered": {
      "deliveries": [
       {
        "attempt": "e5cf76c285",
        "gateway_id": "msg-0001",
        "invoice": "INV-2041",
        "payload": "67bdfc31a3"
       }
      ],
      "explain": [
       "No customer reply on file, so nothing to classify.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 9 days overdue.",
       "Drafted a reminder (stage 2).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt e5cf76c2\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001.",
       "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
      ],
      "spans": [
       {
        "attrs": {},
        "kind": "step",
        "name": "no_reply_on_file"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 9,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 2 reminder, 9 days overdue",
         "rule": "R11",
         "stage": 2
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 220,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 2,
         "subject": "Invoice INV-2041: $18,400.00 past due"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "e5cf76c285b3"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "e5cf76c285b3",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       },
       {
        "attrs": {
         "gateway_id": "msg-0001",
         "key": "e5cf76c285b3"
        },
        "kind": "tool",
        "name": "send_recovered"
       }
      ],
      "state": "SENT",
      "states": {
       "INV-2041": "SENT",
       "INV-2042": "AWAITING_APPROVAL",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "AWAITING_APPROVAL",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "ESCALATED",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "AWAITING_APPROVAL",
       "INV-2053": "ESCALATED"
      },
      "violations": []
     }
    },
    "dispute": {
     "deliveries": [],
     "explain": [
      "No customer reply on file, so nothing to classify.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 9 days overdue.",
      "Drafted a reminder (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve.",
      "morgan (manager) decided 'approve'.",
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 9 days overdue.",
      "Drafted a reminder (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve."
     ],
     "spans": [
      {
       "attrs": {},
       "kind": "step",
       "name": "no_reply_on_file"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 9,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 reminder, 9 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 220,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2041: $18,400.00 past due"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "morgan",
        "decision": "approve",
        "note": "",
        "role": "ar_manager"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 9,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 reminder, 9 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 220,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2041: $18,400.00 past due"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "states": {
      "INV-2041": "AWAITING_APPROVAL",
      "INV-2042": "AWAITING_APPROVAL",
      "INV-2043": "AWAITING_APPROVAL",
      "INV-2044": "ESCALATED",
      "INV-2045": "AWAITING_APPROVAL",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "ESCALATED",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "AWAITING_APPROVAL",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "handoff": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt e5cf76c2\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "e5cf76c285b3"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "e5cf76c285b3",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT"
    },
    "interrupted": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt e5cf76c2\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "e5cf76c285b3"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "e5cf76c285b3",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENDING"
    },
    "late_reply": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
    "resume": {
     "explain": [
      "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
     ],
     "spans": [
      {
       "attrs": {
        "gateway_id": "msg-0001",
        "key": "e5cf76c285b3"
       },
       "kind": "tool",
       "name": "send_recovered"
      }
     ],
     "state": "SENT"
    },
    "reviews": {
     "ar_manager": {
      "approve": {
       "explain": [
        "morgan (manager) decided 'approve'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "approve",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "APPROVED"
      },
      "reject": {
       "explain": [
        "morgan (manager) decided 'reject'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "reject",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "REJECTED"
      }
     }
    },
    "send": {
     "deliveries": [
      {
       "attempt": "e5cf76c285",
       "gateway_id": "msg-0001",
       "invoice": "INV-2041",
       "payload": "67bdfc31a3"
      }
     ],
     "explain": [
      "No customer reply on file, so nothing to classify.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 9 days overdue.",
      "Drafted a reminder (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve.",
      "morgan (manager) decided 'approve'.",
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt e5cf76c2\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {},
       "kind": "step",
       "name": "no_reply_on_file"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 9,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 reminder, 9 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 220,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2041: $18,400.00 past due"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "morgan",
        "decision": "approve",
        "note": "",
        "role": "ar_manager"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "key": "e5cf76c285b3"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "e5cf76c285b3",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT",
     "states": {
      "INV-2041": "SENT",
      "INV-2042": "AWAITING_APPROVAL",
      "INV-2043": "AWAITING_APPROVAL",
      "INV-2044": "ESCALATED",
      "INV-2045": "AWAITING_APPROVAL",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "ESCALATED",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "AWAITING_APPROVAL",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "withdraw_approved": {
     "draft": {
      "body": "Hi D.,\n\nInvoice INV-2041 for $18,400.00 was due on 2026-12-08 and is now 9 days past due. Could you let us know when we can expect payment? You can pay here: https://pay.example/INV-2041\n\nThank you,\nAccounts Receivable",
      "subject": "Invoice INV-2041: $18,400.00 past due"
     },
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 9 days overdue.",
      "Drafted a reminder (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve."
     ],
     "role": "ar_manager",
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 9,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 reminder, 9 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 220,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2041: $18,400.00 past due"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "version": 2
    },
    "withdraw_waiting": {
     "draft": {
      "body": "Hi D.,\n\nInvoice INV-2041 for $18,400.00 was due on 2026-12-08 and is now 9 days past due. Could you let us know when we can expect payment? You can pay here: https://pay.example/INV-2041\n\nThank you,\nAccounts Receivable",
      "subject": "Invoice INV-2041: $18,400.00 past due"
     },
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Draft withdrawn before review finished: new customer message or recorded resolution after the draft.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 9 days overdue.",
      "Drafted a reminder (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve."
     ],
     "role": "ar_manager",
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "withdraw_draft"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 9,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 reminder, 9 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 220,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2041: $18,400.00 past due"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "version": 2
    }
   },
   "INV-2042": {
    "account": "C2",
    "cooldown": {
     "INV-2052": {
      "explain": [
       "Send gate: policy now says hold: customer was contacted on 2026-12-17; cooldown is 3 days.",
       "Approval invalidated: policy changed to hold. The item goes back through classification."
      ],
      "spans": [
       {
        "attrs": {
         "result": "policy now says hold: customer was contacted on 2026-12-17; cooldown is 3 days"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "why": "policy changed to hold"
        },
        "kind": "policy",
        "name": "invalidate_approval"
       }
      ],
      "state": "HELD"
     }
    },
    "crash": {
     "after_crash": {
      "deliveries": [
       {
        "attempt": "f313a2e229",
        "gateway_id": "msg-0001",
        "invoice": "INV-2042",
        "payload": "5b8b4e0c33"
       }
      ],
      "explain": [
       "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 24 days overdue.",
       "Drafted a reminder (stage 3).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt f313a2e2\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001."
      ],
      "spans": [
       {
        "attrs": {
         "message": "M-901",
         "received": "2026-12-15"
        },
        "kind": "tool",
        "name": "read_reply"
       },
       {
        "attrs": {
         "also": [],
         "confidence": 0.6,
         "date": null,
         "date_note": null,
         "evidence": "",
         "input": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
         "intent": "none",
         "message": "M-901",
         "model": "scripted",
         "prompt": "v1",
         "received": "2026-12-15",
         "signal_dates": {}
        },
        "kind": "model",
        "name": "classify_reply"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 24,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 3 reminder, 24 days overdue",
         "rule": "R11",
         "stage": 3
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 256,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 3,
         "subject": "Final notice: invoice INV-2042"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "f313a2e2299d"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "f313a2e2299d",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       }
      ],
      "state": "SENDING",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "SENDING",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "AWAITING_APPROVAL",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "ESCALATED",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "AWAITING_APPROVAL",
       "INV-2053": "ESCALATED"
      },
      "violations": [
       "delivered but never recorded: run-2026-12-17:INV-2042",
       "provider receipt id mismatch: run-2026-12-17:INV-2042",
       "recorded sends differ from provider acceptances"
      ]
     },
     "blind_retry": {
      "deliveries": [
       {
        "attempt": "f313a2e229",
        "gateway_id": "msg-0001",
        "invoice": "INV-2042",
        "payload": "5b8b4e0c33"
       },
       {
        "attempt": "f313a2e229",
        "gateway_id": "msg-0002",
        "invoice": "INV-2042",
        "payload": "5b8b4e0c33"
       }
      ],
      "duplicates": 1
     },
     "recovered": {
      "deliveries": [
       {
        "attempt": "f313a2e229",
        "gateway_id": "msg-0001",
        "invoice": "INV-2042",
        "payload": "5b8b4e0c33"
       }
      ],
      "explain": [
       "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 24 days overdue.",
       "Drafted a reminder (stage 3).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt f313a2e2\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001.",
       "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
      ],
      "spans": [
       {
        "attrs": {
         "message": "M-901",
         "received": "2026-12-15"
        },
        "kind": "tool",
        "name": "read_reply"
       },
       {
        "attrs": {
         "also": [],
         "confidence": 0.6,
         "date": null,
         "date_note": null,
         "evidence": "",
         "input": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
         "intent": "none",
         "message": "M-901",
         "model": "scripted",
         "prompt": "v1",
         "received": "2026-12-15",
         "signal_dates": {}
        },
        "kind": "model",
        "name": "classify_reply"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 24,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 3 reminder, 24 days overdue",
         "rule": "R11",
         "stage": 3
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 256,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 3,
         "subject": "Final notice: invoice INV-2042"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "f313a2e2299d"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "f313a2e2299d",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       },
       {
        "attrs": {
         "gateway_id": "msg-0001",
         "key": "f313a2e2299d"
        },
        "kind": "tool",
        "name": "send_recovered"
       }
      ],
      "state": "SENT",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "SENT",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "AWAITING_APPROVAL",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "ESCALATED",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "AWAITING_APPROVAL",
       "INV-2053": "ESCALATED"
      },
      "violations": []
     }
    },
    "dispute": {
     "deliveries": [],
     "explain": [
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 24 days overdue.",
      "Drafted a reminder (stage 3).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve.",
      "morgan (manager) decided 'approve'.",
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Also read an earlier message from this customer: 'none' (confidence 0.6).",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 24 days overdue.",
      "Drafted a reminder (stage 3).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve."
     ],
     "spans": [
      {
       "attrs": {
        "message": "M-901",
        "received": "2026-12-15"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
        "intent": "none",
        "message": "M-901",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-15",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 24,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 3 reminder, 24 days overdue",
        "rule": "R11",
        "stage": 3
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 256,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 3,
        "subject": "Final notice: invoice INV-2042"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "morgan",
        "decision": "approve",
        "note": "",
        "role": "ar_manager"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
        "intent": "none",
        "message": "M-901",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-15",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_earlier_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 24,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 3 reminder, 24 days overdue",
        "rule": "R11",
        "stage": 3
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 256,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 3,
        "subject": "Final notice: invoice INV-2042"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "states": {
      "INV-2041": "AWAITING_APPROVAL",
      "INV-2042": "AWAITING_APPROVAL",
      "INV-2043": "AWAITING_APPROVAL",
      "INV-2044": "ESCALATED",
      "INV-2045": "AWAITING_APPROVAL",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "ESCALATED",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "AWAITING_APPROVAL",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "handoff": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt f313a2e2\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "f313a2e2299d"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "f313a2e2299d",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT"
    },
    "interrupted": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt f313a2e2\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "f313a2e2299d"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "f313a2e2299d",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENDING"
    },
    "late_reply": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
    "resume": {
     "explain": [
      "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
     ],
     "spans": [
      {
       "attrs": {
        "gateway_id": "msg-0001",
        "key": "f313a2e2299d"
       },
       "kind": "tool",
       "name": "send_recovered"
      }
     ],
     "state": "SENT"
    },
    "reviews": {
     "ar_manager": {
      "approve": {
       "explain": [
        "morgan (manager) decided 'approve'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "approve",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "APPROVED"
      },
      "reject": {
       "explain": [
        "morgan (manager) decided 'reject'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "reject",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "REJECTED"
      }
     }
    },
    "send": {
     "deliveries": [
      {
       "attempt": "f313a2e229",
       "gateway_id": "msg-0001",
       "invoice": "INV-2042",
       "payload": "5b8b4e0c33"
      }
     ],
     "explain": [
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 24 days overdue.",
      "Drafted a reminder (stage 3).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve.",
      "morgan (manager) decided 'approve'.",
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt f313a2e2\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "message": "M-901",
        "received": "2026-12-15"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
        "intent": "none",
        "message": "M-901",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-15",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 24,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 3 reminder, 24 days overdue",
        "rule": "R11",
        "stage": 3
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 256,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 3,
        "subject": "Final notice: invoice INV-2042"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "morgan",
        "decision": "approve",
        "note": "",
        "role": "ar_manager"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "key": "f313a2e2299d"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "f313a2e2299d",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT",
     "states": {
      "INV-2041": "AWAITING_APPROVAL",
      "INV-2042": "SENT",
      "INV-2043": "AWAITING_APPROVAL",
      "INV-2044": "ESCALATED",
      "INV-2045": "AWAITING_APPROVAL",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "ESCALATED",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "AWAITING_APPROVAL",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "then": {
     "INV-2052": {
      "deliveries": [
       {
        "attempt": "f313a2e229",
        "gateway_id": "msg-0001",
        "invoice": "INV-2042",
        "payload": "5b8b4e0c33"
       }
      ],
      "explain": [
       "No customer reply on file, so nothing to classify.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 10 days overdue.",
       "Drafted a reminder (stage 2).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Send gate: policy now says hold: customer was contacted on 2026-12-17; cooldown is 3 days.",
       "Approval invalidated: policy changed to hold. The item goes back through classification."
      ],
      "spans": [
       {
        "attrs": {},
        "kind": "step",
        "name": "no_reply_on_file"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 10,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 2 reminder, 10 days overdue",
         "rule": "R11",
         "stage": 2
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 221,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 2,
         "subject": "Invoice INV-2052: $6,100.00 past due"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "result": "policy now says hold: customer was contacted on 2026-12-17; cooldown is 3 days"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "why": "policy changed to hold"
        },
        "kind": "policy",
        "name": "invalidate_approval"
       }
      ],
      "state": "HELD",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "SENT",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "AWAITING_APPROVAL",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "ESCALATED",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "HELD",
       "INV-2053": "ESCALATED"
      },
      "violations": []
     }
    },
    "withdraw_approved": {
     "draft": {
      "body": "Hi P.,\n\nThis is a final notice for invoice INV-2042 ($42,750.00, due 2026-11-23, 24 days past due). Please pay today at https://pay.example/INV-2042 or reply so we can agree a date. After that, our manager will contact you directly.\n\nAccounts Receivable",
      "subject": "Final notice: invoice INV-2042"
     },
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Also read an earlier message from this customer: 'none' (confidence 0.6).",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 24 days overdue.",
      "Drafted a reminder (stage 3).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve."
     ],
     "role": "ar_manager",
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
        "intent": "none",
        "message": "M-901",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-15",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_earlier_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 24,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 3 reminder, 24 days overdue",
        "rule": "R11",
        "stage": 3
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 256,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 3,
        "subject": "Final notice: invoice INV-2042"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "version": 2
    },
    "withdraw_waiting": {
     "draft": {
      "body": "Hi P.,\n\nThis is a final notice for invoice INV-2042 ($42,750.00, due 2026-11-23, 24 days past due). Please pay today at https://pay.example/INV-2042 or reply so we can agree a date. After that, our manager will contact you directly.\n\nAccounts Receivable",
      "subject": "Final notice: invoice INV-2042"
     },
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Draft withdrawn before review finished: new customer message or recorded resolution after the draft.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Also read an earlier message from this customer: 'none' (confidence 0.6).",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 24 days overdue.",
      "Drafted a reminder (stage 3).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve."
     ],
     "role": "ar_manager",
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "withdraw_draft"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
        "intent": "none",
        "message": "M-901",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-15",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_earlier_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 24,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 3 reminder, 24 days overdue",
        "rule": "R11",
        "stage": 3
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 256,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 3,
        "subject": "Final notice: invoice INV-2042"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "version": 2
    }
   },
   "INV-2043": {
    "account": "C3",
    "crash": {
     "after_crash": {
      "deliveries": [
       {
        "attempt": "4cd7ff8011",
        "gateway_id": "msg-0001",
        "invoice": "INV-2043",
        "payload": "d9f6f4244a"
       }
      ],
      "explain": [
       "No customer reply on file, so nothing to classify.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
       "Drafted a reminder (stage 1).",
       "Reviewer passed the draft.",
       "Paused for a person: a clerk or a manager must approve.",
       "pat (clerk) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt 4cd7ff80\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001."
      ],
      "spans": [
       {
        "attrs": {},
        "kind": "step",
        "name": "no_reply_on_file"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 3,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 1 reminder, 3 days overdue",
         "rule": "R11",
         "stage": 1
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 207,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 1,
         "subject": "Invoice INV-2043: a quick reminder"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_clerk"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "pat",
         "decision": "approve",
         "note": "",
         "role": "ar_clerk"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "4cd7ff8011c3"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "4cd7ff8011c3",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       }
      ],
      "state": "SENDING",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "AWAITING_APPROVAL",
       "INV-2043": "SENDING",
       "INV-2044": "ESCALATED",
       "INV-2045": "AWAITING_APPROVAL",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "ESCALATED",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "AWAITING_APPROVAL",
       "INV-2053": "ESCALATED"
      },
      "violations": [
       "delivered but never recorded: run-2026-12-17:INV-2043",
       "provider receipt id mismatch: run-2026-12-17:INV-2043",
       "recorded sends differ from provider acceptances"
      ]
     },
     "blind_retry": {
      "deliveries": [
       {
        "attempt": "4cd7ff8011",
        "gateway_id": "msg-0001",
        "invoice": "INV-2043",
        "payload": "d9f6f4244a"
       },
       {
        "attempt": "4cd7ff8011",
        "gateway_id": "msg-0002",
        "invoice": "INV-2043",
        "payload": "d9f6f4244a"
       }
      ],
      "duplicates": 1
     },
     "recovered": {
      "deliveries": [
       {
        "attempt": "4cd7ff8011",
        "gateway_id": "msg-0001",
        "invoice": "INV-2043",
        "payload": "d9f6f4244a"
       }
      ],
      "explain": [
       "No customer reply on file, so nothing to classify.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
       "Drafted a reminder (stage 1).",
       "Reviewer passed the draft.",
       "Paused for a person: a clerk or a manager must approve.",
       "pat (clerk) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt 4cd7ff80\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001.",
       "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
      ],
      "spans": [
       {
        "attrs": {},
        "kind": "step",
        "name": "no_reply_on_file"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 3,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 1 reminder, 3 days overdue",
         "rule": "R11",
         "stage": 1
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 207,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 1,
         "subject": "Invoice INV-2043: a quick reminder"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_clerk"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "pat",
         "decision": "approve",
         "note": "",
         "role": "ar_clerk"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "4cd7ff8011c3"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "4cd7ff8011c3",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       },
       {
        "attrs": {
         "gateway_id": "msg-0001",
         "key": "4cd7ff8011c3"
        },
        "kind": "tool",
        "name": "send_recovered"
       }
      ],
      "state": "SENT",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "AWAITING_APPROVAL",
       "INV-2043": "SENT",
       "INV-2044": "ESCALATED",
       "INV-2045": "AWAITING_APPROVAL",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "ESCALATED",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "AWAITING_APPROVAL",
       "INV-2053": "ESCALATED"
      },
      "violations": []
     }
    },
    "dispute": {
     "deliveries": [],
     "explain": [
      "No customer reply on file, so nothing to classify.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
      "Drafted a reminder (stage 1).",
      "Reviewer passed the draft.",
      "Paused for a person: a clerk or a manager must approve.",
      "pat (clerk) decided 'approve'.",
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
      "Drafted a reminder (stage 1).",
      "Reviewer passed the draft.",
      "Paused for a person: a clerk or a manager must approve."
     ],
     "spans": [
      {
       "attrs": {},
       "kind": "step",
       "name": "no_reply_on_file"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 3,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 1 reminder, 3 days overdue",
        "rule": "R11",
        "stage": 1
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 207,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 1,
        "subject": "Invoice INV-2043: a quick reminder"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_clerk"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "pat",
        "decision": "approve",
        "note": "",
        "role": "ar_clerk"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 3,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 1 reminder, 3 days overdue",
        "rule": "R11",
        "stage": 1
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 207,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 1,
        "subject": "Invoice INV-2043: a quick reminder"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_clerk"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "states": {
      "INV-2041": "AWAITING_APPROVAL",
      "INV-2042": "AWAITING_APPROVAL",
      "INV-2043": "AWAITING_APPROVAL",
      "INV-2044": "ESCALATED",
      "INV-2045": "AWAITING_APPROVAL",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "ESCALATED",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "AWAITING_APPROVAL",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "handoff": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt 4cd7ff80\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "4cd7ff8011c3"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "4cd7ff8011c3",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT"
    },
    "interrupted": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt 4cd7ff80\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "4cd7ff8011c3"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "4cd7ff8011c3",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENDING"
    },
    "late_reply": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
    "resume": {
     "explain": [
      "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
     ],
     "spans": [
      {
       "attrs": {
        "gateway_id": "msg-0001",
        "key": "4cd7ff8011c3"
       },
       "kind": "tool",
       "name": "send_recovered"
      }
     ],
     "state": "SENT"
    },
    "reviews": {
     "ar_clerk": {
      "approve": {
       "explain": [
        "pat (clerk) decided 'approve'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "pat",
          "decision": "approve",
          "note": "",
          "role": "ar_clerk"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "APPROVED"
      },
      "reject": {
       "explain": [
        "pat (clerk) decided 'reject'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "pat",
          "decision": "reject",
          "note": "",
          "role": "ar_clerk"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "REJECTED"
      }
     },
     "ar_manager": {
      "approve": {
       "explain": [
        "morgan (manager) decided 'approve'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "approve",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "APPROVED"
      },
      "reject": {
       "explain": [
        "morgan (manager) decided 'reject'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "reject",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "REJECTED"
      }
     }
    },
    "send": {
     "deliveries": [
      {
       "attempt": "4cd7ff8011",
       "gateway_id": "msg-0001",
       "invoice": "INV-2043",
       "payload": "d9f6f4244a"
      }
     ],
     "explain": [
      "No customer reply on file, so nothing to classify.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
      "Drafted a reminder (stage 1).",
      "Reviewer passed the draft.",
      "Paused for a person: a clerk or a manager must approve.",
      "pat (clerk) decided 'approve'.",
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt 4cd7ff80\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {},
       "kind": "step",
       "name": "no_reply_on_file"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 3,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 1 reminder, 3 days overdue",
        "rule": "R11",
        "stage": 1
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 207,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 1,
        "subject": "Invoice INV-2043: a quick reminder"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_clerk"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "pat",
        "decision": "approve",
        "note": "",
        "role": "ar_clerk"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "key": "4cd7ff8011c3"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "4cd7ff8011c3",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT",
     "states": {
      "INV-2041": "AWAITING_APPROVAL",
      "INV-2042": "AWAITING_APPROVAL",
      "INV-2043": "SENT",
      "INV-2044": "ESCALATED",
      "INV-2045": "AWAITING_APPROVAL",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "ESCALATED",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "AWAITING_APPROVAL",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "withdraw_approved": {
     "draft": {
      "body": "Hi T.,\n\nA friendly note that invoice INV-2043 for $2,150.00 was due on 2026-12-14. If it's already on its way, thank you. Otherwise you can pay here: https://pay.example/INV-2043\n\nBest,\nAccounts Receivable",
      "subject": "Invoice INV-2043: a quick reminder"
     },
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
      "Drafted a reminder (stage 1).",
      "Reviewer passed the draft.",
      "Paused for a person: a clerk or a manager must approve."
     ],
     "role": "ar_clerk",
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 3,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 1 reminder, 3 days overdue",
        "rule": "R11",
        "stage": 1
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 207,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 1,
        "subject": "Invoice INV-2043: a quick reminder"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_clerk"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "version": 2
    },
    "withdraw_waiting": {
     "draft": {
      "body": "Hi T.,\n\nA friendly note that invoice INV-2043 for $2,150.00 was due on 2026-12-14. If it's already on its way, thank you. Otherwise you can pay here: https://pay.example/INV-2043\n\nBest,\nAccounts Receivable",
      "subject": "Invoice INV-2043: a quick reminder"
     },
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Draft withdrawn before review finished: new customer message or recorded resolution after the draft.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
      "Drafted a reminder (stage 1).",
      "Reviewer passed the draft.",
      "Paused for a person: a clerk or a manager must approve."
     ],
     "role": "ar_clerk",
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "withdraw_draft"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 3,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 1 reminder, 3 days overdue",
        "rule": "R11",
        "stage": 1
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 207,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 1,
        "subject": "Invoice INV-2043: a quick reminder"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_clerk"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "version": 2
    }
   },
   "INV-2045": {
    "account": "C5",
    "crash": {
     "after_crash": {
      "deliveries": [
       {
        "attempt": "f768dec861",
        "gateway_id": "msg-0001",
        "invoice": "INV-2045",
        "payload": "88502bf0e8"
       }
      ],
      "explain": [
       "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 31 days overdue.",
       "Drafted a reminder (stage 3).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt f768dec8\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001."
      ],
      "spans": [
       {
        "attrs": {
         "message": "M-903",
         "received": "2026-12-14"
        },
        "kind": "tool",
        "name": "read_reply"
       },
       {
        "attrs": {
         "also": [],
         "confidence": 0.6,
         "date": null,
         "date_note": null,
         "evidence": "",
         "input": "Finance approves this batch on December 21 and we will pay by December 23.",
         "intent": "none",
         "message": "M-903",
         "model": "scripted",
         "prompt": "v1",
         "received": "2026-12-14",
         "signal_dates": {}
        },
        "kind": "model",
        "name": "classify_reply"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 31,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 3 reminder, 31 days overdue",
         "rule": "R11",
         "stage": 3
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 255,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 3,
         "subject": "Final notice: invoice INV-2045"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "f768dec86155"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "f768dec86155",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       }
      ],
      "state": "SENDING",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "AWAITING_APPROVAL",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "SENDING",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "ESCALATED",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "AWAITING_APPROVAL",
       "INV-2053": "ESCALATED"
      },
      "violations": [
       "delivered but never recorded: run-2026-12-17:INV-2045",
       "provider receipt id mismatch: run-2026-12-17:INV-2045",
       "recorded sends differ from provider acceptances"
      ]
     },
     "blind_retry": {
      "deliveries": [
       {
        "attempt": "f768dec861",
        "gateway_id": "msg-0001",
        "invoice": "INV-2045",
        "payload": "88502bf0e8"
       },
       {
        "attempt": "f768dec861",
        "gateway_id": "msg-0002",
        "invoice": "INV-2045",
        "payload": "88502bf0e8"
       }
      ],
      "duplicates": 1
     },
     "recovered": {
      "deliveries": [
       {
        "attempt": "f768dec861",
        "gateway_id": "msg-0001",
        "invoice": "INV-2045",
        "payload": "88502bf0e8"
       }
      ],
      "explain": [
       "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 31 days overdue.",
       "Drafted a reminder (stage 3).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt f768dec8\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001.",
       "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
      ],
      "spans": [
       {
        "attrs": {
         "message": "M-903",
         "received": "2026-12-14"
        },
        "kind": "tool",
        "name": "read_reply"
       },
       {
        "attrs": {
         "also": [],
         "confidence": 0.6,
         "date": null,
         "date_note": null,
         "evidence": "",
         "input": "Finance approves this batch on December 21 and we will pay by December 23.",
         "intent": "none",
         "message": "M-903",
         "model": "scripted",
         "prompt": "v1",
         "received": "2026-12-14",
         "signal_dates": {}
        },
        "kind": "model",
        "name": "classify_reply"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 31,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 3 reminder, 31 days overdue",
         "rule": "R11",
         "stage": 3
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 255,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 3,
         "subject": "Final notice: invoice INV-2045"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "f768dec86155"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "f768dec86155",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       },
       {
        "attrs": {
         "gateway_id": "msg-0001",
         "key": "f768dec86155"
        },
        "kind": "tool",
        "name": "send_recovered"
       }
      ],
      "state": "SENT",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "AWAITING_APPROVAL",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "SENT",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "ESCALATED",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "AWAITING_APPROVAL",
       "INV-2053": "ESCALATED"
      },
      "violations": []
     }
    },
    "dispute": {
     "deliveries": [],
     "explain": [
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 31 days overdue.",
      "Drafted a reminder (stage 3).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve.",
      "morgan (manager) decided 'approve'.",
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Also read an earlier message from this customer: 'none' (confidence 0.6).",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 31 days overdue.",
      "Drafted a reminder (stage 3).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve."
     ],
     "spans": [
      {
       "attrs": {
        "message": "M-903",
        "received": "2026-12-14"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "Finance approves this batch on December 21 and we will pay by December 23.",
        "intent": "none",
        "message": "M-903",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-14",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 31,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 3 reminder, 31 days overdue",
        "rule": "R11",
        "stage": 3
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 255,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 3,
        "subject": "Final notice: invoice INV-2045"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "morgan",
        "decision": "approve",
        "note": "",
        "role": "ar_manager"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "Finance approves this batch on December 21 and we will pay by December 23.",
        "intent": "none",
        "message": "M-903",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-14",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_earlier_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 31,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 3 reminder, 31 days overdue",
        "rule": "R11",
        "stage": 3
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 255,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 3,
        "subject": "Final notice: invoice INV-2045"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "states": {
      "INV-2041": "AWAITING_APPROVAL",
      "INV-2042": "AWAITING_APPROVAL",
      "INV-2043": "AWAITING_APPROVAL",
      "INV-2044": "ESCALATED",
      "INV-2045": "AWAITING_APPROVAL",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "ESCALATED",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "AWAITING_APPROVAL",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "handoff": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt f768dec8\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "f768dec86155"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "f768dec86155",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT"
    },
    "interrupted": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt f768dec8\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "f768dec86155"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "f768dec86155",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENDING"
    },
    "late_reply": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
    "resume": {
     "explain": [
      "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
     ],
     "spans": [
      {
       "attrs": {
        "gateway_id": "msg-0001",
        "key": "f768dec86155"
       },
       "kind": "tool",
       "name": "send_recovered"
      }
     ],
     "state": "SENT"
    },
    "reviews": {
     "ar_manager": {
      "approve": {
       "explain": [
        "morgan (manager) decided 'approve'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "approve",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "APPROVED"
      },
      "reject": {
       "explain": [
        "morgan (manager) decided 'reject'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "reject",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "REJECTED"
      }
     }
    },
    "send": {
     "deliveries": [
      {
       "attempt": "f768dec861",
       "gateway_id": "msg-0001",
       "invoice": "INV-2045",
       "payload": "88502bf0e8"
      }
     ],
     "explain": [
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 31 days overdue.",
      "Drafted a reminder (stage 3).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve.",
      "morgan (manager) decided 'approve'.",
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt f768dec8\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "message": "M-903",
        "received": "2026-12-14"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "Finance approves this batch on December 21 and we will pay by December 23.",
        "intent": "none",
        "message": "M-903",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-14",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 31,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 3 reminder, 31 days overdue",
        "rule": "R11",
        "stage": 3
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 255,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 3,
        "subject": "Final notice: invoice INV-2045"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "morgan",
        "decision": "approve",
        "note": "",
        "role": "ar_manager"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "key": "f768dec86155"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "f768dec86155",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT",
     "states": {
      "INV-2041": "AWAITING_APPROVAL",
      "INV-2042": "AWAITING_APPROVAL",
      "INV-2043": "AWAITING_APPROVAL",
      "INV-2044": "ESCALATED",
      "INV-2045": "SENT",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "ESCALATED",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "AWAITING_APPROVAL",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "withdraw_approved": {
     "draft": {
      "body": "Hi O.,\n\nThis is a final notice for invoice INV-2045 ($27,300.00, due 2026-11-16, 31 days past due). Please pay today at https://pay.example/INV-2045 or reply so we can agree a date. After that, our manager will contact you directly.\n\nAccounts Receivable",
      "subject": "Final notice: invoice INV-2045"
     },
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Also read an earlier message from this customer: 'none' (confidence 0.6).",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 31 days overdue.",
      "Drafted a reminder (stage 3).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve."
     ],
     "role": "ar_manager",
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "Finance approves this batch on December 21 and we will pay by December 23.",
        "intent": "none",
        "message": "M-903",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-14",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_earlier_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 31,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 3 reminder, 31 days overdue",
        "rule": "R11",
        "stage": 3
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 255,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 3,
        "subject": "Final notice: invoice INV-2045"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "version": 2
    },
    "withdraw_waiting": {
     "draft": {
      "body": "Hi O.,\n\nThis is a final notice for invoice INV-2045 ($27,300.00, due 2026-11-16, 31 days past due). Please pay today at https://pay.example/INV-2045 or reply so we can agree a date. After that, our manager will contact you directly.\n\nAccounts Receivable",
      "subject": "Final notice: invoice INV-2045"
     },
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Draft withdrawn before review finished: new customer message or recorded resolution after the draft.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Also read an earlier message from this customer: 'none' (confidence 0.6).",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 31 days overdue.",
      "Drafted a reminder (stage 3).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve."
     ],
     "role": "ar_manager",
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "withdraw_draft"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "Finance approves this batch on December 21 and we will pay by December 23.",
        "intent": "none",
        "message": "M-903",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-14",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_earlier_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 31,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 3 reminder, 31 days overdue",
        "rule": "R11",
        "stage": 3
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 255,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 3,
        "subject": "Final notice: invoice INV-2045"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "version": 2
    }
   },
   "INV-2052": {
    "account": "C2",
    "cooldown": {
     "INV-2042": {
      "explain": [
       "Send gate: policy now says hold: customer was contacted on 2026-12-17; cooldown is 3 days.",
       "Approval invalidated: policy changed to hold. The item goes back through classification."
      ],
      "spans": [
       {
        "attrs": {
         "result": "policy now says hold: customer was contacted on 2026-12-17; cooldown is 3 days"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "why": "policy changed to hold"
        },
        "kind": "policy",
        "name": "invalidate_approval"
       }
      ],
      "state": "HELD"
     }
    },
    "crash": {
     "after_crash": {
      "deliveries": [
       {
        "attempt": "fda5c70a8f",
        "gateway_id": "msg-0001",
        "invoice": "INV-2052",
        "payload": "b61cf45657"
       }
      ],
      "explain": [
       "No customer reply on file, so nothing to classify.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 10 days overdue.",
       "Drafted a reminder (stage 2).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt fda5c70a\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001."
      ],
      "spans": [
       {
        "attrs": {},
        "kind": "step",
        "name": "no_reply_on_file"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 10,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 2 reminder, 10 days overdue",
         "rule": "R11",
         "stage": 2
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 221,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 2,
         "subject": "Invoice INV-2052: $6,100.00 past due"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "fda5c70a8fbf"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "fda5c70a8fbf",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       }
      ],
      "state": "SENDING",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "AWAITING_APPROVAL",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "AWAITING_APPROVAL",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "ESCALATED",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "SENDING",
       "INV-2053": "ESCALATED"
      },
      "violations": [
       "delivered but never recorded: run-2026-12-17:INV-2052",
       "provider receipt id mismatch: run-2026-12-17:INV-2052",
       "recorded sends differ from provider acceptances"
      ]
     },
     "blind_retry": {
      "deliveries": [
       {
        "attempt": "fda5c70a8f",
        "gateway_id": "msg-0001",
        "invoice": "INV-2052",
        "payload": "b61cf45657"
       },
       {
        "attempt": "fda5c70a8f",
        "gateway_id": "msg-0002",
        "invoice": "INV-2052",
        "payload": "b61cf45657"
       }
      ],
      "duplicates": 1
     },
     "recovered": {
      "deliveries": [
       {
        "attempt": "fda5c70a8f",
        "gateway_id": "msg-0001",
        "invoice": "INV-2052",
        "payload": "b61cf45657"
       }
      ],
      "explain": [
       "No customer reply on file, so nothing to classify.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 10 days overdue.",
       "Drafted a reminder (stage 2).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt fda5c70a\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001.",
       "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
      ],
      "spans": [
       {
        "attrs": {},
        "kind": "step",
        "name": "no_reply_on_file"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 10,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 2 reminder, 10 days overdue",
         "rule": "R11",
         "stage": 2
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 221,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 2,
         "subject": "Invoice INV-2052: $6,100.00 past due"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "fda5c70a8fbf"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "fda5c70a8fbf",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       },
       {
        "attrs": {
         "gateway_id": "msg-0001",
         "key": "fda5c70a8fbf"
        },
        "kind": "tool",
        "name": "send_recovered"
       }
      ],
      "state": "SENT",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "AWAITING_APPROVAL",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "AWAITING_APPROVAL",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "ESCALATED",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "SENT",
       "INV-2053": "ESCALATED"
      },
      "violations": []
     }
    },
    "dispute": {
     "deliveries": [],
     "explain": [
      "No customer reply on file, so nothing to classify.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 10 days overdue.",
      "Drafted a reminder (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve.",
      "morgan (manager) decided 'approve'.",
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 10 days overdue.",
      "Drafted a reminder (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve."
     ],
     "spans": [
      {
       "attrs": {},
       "kind": "step",
       "name": "no_reply_on_file"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 10,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 reminder, 10 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 221,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2052: $6,100.00 past due"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "morgan",
        "decision": "approve",
        "note": "",
        "role": "ar_manager"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 10,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 reminder, 10 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 221,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2052: $6,100.00 past due"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "states": {
      "INV-2041": "AWAITING_APPROVAL",
      "INV-2042": "AWAITING_APPROVAL",
      "INV-2043": "AWAITING_APPROVAL",
      "INV-2044": "ESCALATED",
      "INV-2045": "AWAITING_APPROVAL",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "ESCALATED",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "AWAITING_APPROVAL",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "handoff": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt fda5c70a\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "fda5c70a8fbf"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "fda5c70a8fbf",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT"
    },
    "interrupted": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt fda5c70a\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "fda5c70a8fbf"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "fda5c70a8fbf",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENDING"
    },
    "late_reply": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
    "resume": {
     "explain": [
      "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
     ],
     "spans": [
      {
       "attrs": {
        "gateway_id": "msg-0001",
        "key": "fda5c70a8fbf"
       },
       "kind": "tool",
       "name": "send_recovered"
      }
     ],
     "state": "SENT"
    },
    "reviews": {
     "ar_manager": {
      "approve": {
       "explain": [
        "morgan (manager) decided 'approve'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "approve",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "APPROVED"
      },
      "reject": {
       "explain": [
        "morgan (manager) decided 'reject'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "reject",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "REJECTED"
      }
     }
    },
    "send": {
     "deliveries": [
      {
       "attempt": "fda5c70a8f",
       "gateway_id": "msg-0001",
       "invoice": "INV-2052",
       "payload": "b61cf45657"
      }
     ],
     "explain": [
      "No customer reply on file, so nothing to classify.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 10 days overdue.",
      "Drafted a reminder (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve.",
      "morgan (manager) decided 'approve'.",
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt fda5c70a\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {},
       "kind": "step",
       "name": "no_reply_on_file"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 10,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 reminder, 10 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 221,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2052: $6,100.00 past due"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "morgan",
        "decision": "approve",
        "note": "",
        "role": "ar_manager"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "key": "fda5c70a8fbf"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "fda5c70a8fbf",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT",
     "states": {
      "INV-2041": "AWAITING_APPROVAL",
      "INV-2042": "AWAITING_APPROVAL",
      "INV-2043": "AWAITING_APPROVAL",
      "INV-2044": "ESCALATED",
      "INV-2045": "AWAITING_APPROVAL",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "ESCALATED",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "SENT",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "then": {
     "INV-2042": {
      "deliveries": [
       {
        "attempt": "fda5c70a8f",
        "gateway_id": "msg-0001",
        "invoice": "INV-2052",
        "payload": "b61cf45657"
       }
      ],
      "explain": [
       "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 3 reminder, 24 days overdue.",
       "Drafted a reminder (stage 3).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Send gate: policy now says hold: customer was contacted on 2026-12-17; cooldown is 3 days.",
       "Approval invalidated: policy changed to hold. The item goes back through classification."
      ],
      "spans": [
       {
        "attrs": {
         "message": "M-901",
         "received": "2026-12-15"
        },
        "kind": "tool",
        "name": "read_reply"
       },
       {
        "attrs": {
         "also": [],
         "confidence": 0.6,
         "date": null,
         "date_note": null,
         "evidence": "",
         "input": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
         "intent": "none",
         "message": "M-901",
         "model": "scripted",
         "prompt": "v1",
         "received": "2026-12-15",
         "signal_dates": {}
        },
        "kind": "model",
        "name": "classify_reply"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 24,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 3 reminder, 24 days overdue",
         "rule": "R11",
         "stage": 3
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 256,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 3,
         "subject": "Final notice: invoice INV-2042"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "result": "policy now says hold: customer was contacted on 2026-12-17; cooldown is 3 days"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "why": "policy changed to hold"
        },
        "kind": "policy",
        "name": "invalidate_approval"
       }
      ],
      "state": "HELD",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "HELD",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "AWAITING_APPROVAL",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "ESCALATED",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "SENT",
       "INV-2053": "ESCALATED"
      },
      "violations": []
     }
    },
    "withdraw_approved": {
     "draft": {
      "body": "Hi P.,\n\nInvoice INV-2052 for $6,100.00 was due on 2026-12-07 and is now 10 days past due. Could you let us know when we can expect payment? You can pay here: https://pay.example/INV-2052\n\nThank you,\nAccounts Receivable",
      "subject": "Invoice INV-2052: $6,100.00 past due"
     },
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 10 days overdue.",
      "Drafted a reminder (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve."
     ],
     "role": "ar_manager",
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 10,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 reminder, 10 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 221,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2052: $6,100.00 past due"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "version": 2
    },
    "withdraw_waiting": {
     "draft": {
      "body": "Hi P.,\n\nInvoice INV-2052 for $6,100.00 was due on 2026-12-07 and is now 10 days past due. Could you let us know when we can expect payment? You can pay here: https://pay.example/INV-2052\n\nThank you,\nAccounts Receivable",
      "subject": "Invoice INV-2052: $6,100.00 past due"
     },
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Draft withdrawn before review finished: new customer message or recorded resolution after the draft.",
      "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 10 days overdue.",
      "Drafted a reminder (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve."
     ],
     "role": "ar_manager",
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "withdraw_draft"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.6,
        "date": null,
        "date_note": null,
        "evidence": "",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "none",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v1",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 10,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 reminder, 10 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 221,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2052: $6,100.00 past due"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 2,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      }
     ],
     "state": "AWAITING_APPROVAL",
     "version": 2
    }
   }
  }
 },
 "v2": {
  "items": [
   {
    "action": "draft",
    "amount": "$18,400.00",
    "amount_cents": 1840000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Northwind Freight",
    "draft": {
     "body": "Hi D.,\n\nInvoice INV-2041 for $18,400.00 was due on 2026-12-08 and is now 9 days past due. Could you let us know when we can expect payment? You can pay here: https://pay.example/INV-2041\n\nThank you,\nAccounts Receivable",
     "subject": "Invoice INV-2041: $18,400.00 past due"
    },
    "due": "2026-12-08",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 9 days overdue.",
     "Drafted a reminder (stage 2).",
     "Reviewer passed the draft.",
     "Paused for a person: a manager must approve."
    ],
    "hold_until": null,
    "invoice": "INV-2041",
    "key": "e5cf76c285b3",
    "owner": null,
    "reason": "stage 2 reminder, 9 days overdue",
    "release": null,
    "reply": null,
    "role": "ar_manager",
    "rule": "R11",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "draft",
       "extra": {
        "days_overdue": 9,
        "kind": "reminder"
       },
       "hold_until": null,
       "owner": null,
       "reason": "stage 2 reminder, 9 days overdue",
       "rule": "R11",
       "stage": 2
      },
      "kind": "policy",
      "name": "policy_decision"
     },
     {
      "attrs": {
       "chars": 220,
       "kind": "reminder",
       "model": "scripted",
       "retry": false,
       "stage": 2,
       "subject": "Invoice INV-2041: $18,400.00 past due"
      },
      "kind": "model",
      "name": "write_draft"
     },
     {
      "attrs": {
       "ok": true,
       "problems": []
      },
      "kind": "agent",
      "name": "review_draft"
     },
     {
      "attrs": {
       "draft_version": 1,
       "required_role": "ar_manager"
      },
      "kind": "human",
      "name": "await_approval"
     }
    ],
    "stage": 2,
    "state": "AWAITING_APPROVAL",
    "status": "open",
    "tier": "enterprise"
   },
   {
    "action": "escalate",
    "amount": "$42,750.00",
    "amount_cents": 4275000,
    "cls": {
     "also": [],
     "confidence": 0.92,
     "date": null,
     "date_note": null,
     "evidence": "dispute / discrepancy language",
     "intent": "dispute",
     "message": "M-901",
     "received": "2026-12-15",
     "signal_dates": {}
    },
    "customer": "Halcyon Health Group",
    "draft": null,
    "due": "2026-11-23",
    "explain": [
     "Read the customer's reply as 'dispute' (confidence 0.92), evidence: dispute / discrepancy language.",
     "Dispute (R4) \u00b7 escalate \u00b7 customer disputes the invoice; route to the AR manager."
    ],
    "hold_until": null,
    "invoice": "INV-2042",
    "key": null,
    "owner": "ar_manager",
    "reason": "customer disputes the invoice; route to the account owner",
    "release": "a person resolves the dispute and records it",
    "reply": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
    "role": null,
    "rule": "R4",
    "scope": "invoice",
    "source": "M-901",
    "spans": [
     {
      "attrs": {
       "message": "M-901",
       "received": "2026-12-15"
      },
      "kind": "tool",
      "name": "read_reply"
     },
     {
      "attrs": {
       "also": [],
       "confidence": 0.92,
       "date": null,
       "date_note": null,
       "evidence": "dispute / discrepancy language",
       "input": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
       "intent": "dispute",
       "message": "M-901",
       "model": "scripted",
       "prompt": "v2",
       "received": "2026-12-15",
       "signal_dates": {}
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {
        "received": "2026-12-15",
        "release": "a person resolves the dispute and records it",
        "scope": "invoice",
        "signal": "dispute",
        "source": "M-901"
       },
       "hold_until": null,
       "owner": "ar_manager",
       "reason": "customer disputes the invoice; route to the account owner",
       "rule": "R4",
       "stage": 3
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 3,
    "state": "ESCALATED",
    "status": "open",
    "tier": "enterprise"
   },
   {
    "action": "draft",
    "amount": "$2,150.00",
    "amount_cents": 215000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Brightline Studios",
    "draft": {
     "body": "Hi T.,\n\nA friendly note that invoice INV-2043 for $2,150.00 was due on 2026-12-14. If it's already on its way, thank you. Otherwise you can pay here: https://pay.example/INV-2043\n\nBest,\nAccounts Receivable",
     "subject": "Invoice INV-2043: a quick reminder"
    },
    "due": "2026-12-14",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
     "Drafted a reminder (stage 1).",
     "Reviewer passed the draft.",
     "Paused for a person: a clerk or a manager must approve."
    ],
    "hold_until": null,
    "invoice": "INV-2043",
    "key": "4cd7ff8011c3",
    "owner": null,
    "reason": "stage 1 reminder, 3 days overdue",
    "release": null,
    "reply": null,
    "role": "ar_clerk",
    "rule": "R11",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "draft",
       "extra": {
        "days_overdue": 3,
        "kind": "reminder"
       },
       "hold_until": null,
       "owner": null,
       "reason": "stage 1 reminder, 3 days overdue",
       "rule": "R11",
       "stage": 1
      },
      "kind": "policy",
      "name": "policy_decision"
     },
     {
      "attrs": {
       "chars": 207,
       "kind": "reminder",
       "model": "scripted",
       "retry": false,
       "stage": 1,
       "subject": "Invoice INV-2043: a quick reminder"
      },
      "kind": "model",
      "name": "write_draft"
     },
     {
      "attrs": {
       "ok": true,
       "problems": []
      },
      "kind": "agent",
      "name": "review_draft"
     },
     {
      "attrs": {
       "draft_version": 1,
       "required_role": "ar_clerk"
      },
      "kind": "human",
      "name": "await_approval"
     }
    ],
    "stage": 1,
    "state": "AWAITING_APPROVAL",
    "status": "open",
    "tier": "smb"
   },
   {
    "action": "escalate",
    "amount": "$860.00",
    "amount_cents": 86000,
    "cls": {
     "also": [],
     "confidence": 0.88,
     "date": null,
     "date_note": null,
     "evidence": "says payment was sent",
     "intent": "paid_claim",
     "message": "M-902",
     "received": "2026-12-16",
     "signal_dates": {}
    },
    "customer": "Orchard & Pine Dental",
    "draft": null,
    "due": "2026-12-05",
    "explain": [
     "Read the customer's reply as 'paid claim' (confidence 0.88), evidence: says payment was sent.",
     "Payment claimed (R5) \u00b7 escalate \u00b7 customer says it paid, ledger shows open; cash application checks before anyone chases."
    ],
    "hold_until": null,
    "invoice": "INV-2044",
    "key": null,
    "owner": "cash_application",
    "reason": "customer says it paid, ledger shows open; cash application checks before anyone chases",
    "release": "cash application finds the payment or a person records that none arrived",
    "reply": "Payment went out Friday via ACH from account [number]. Please confirm receipt.",
    "role": null,
    "rule": "R5",
    "scope": "invoice",
    "source": "M-902",
    "spans": [
     {
      "attrs": {
       "message": "M-902",
       "received": "2026-12-16"
      },
      "kind": "tool",
      "name": "read_reply"
     },
     {
      "attrs": {
       "also": [],
       "confidence": 0.88,
       "date": null,
       "date_note": null,
       "evidence": "says payment was sent",
       "input": "Payment went out Friday via ACH from account [number]. Please confirm receipt.",
       "intent": "paid_claim",
       "message": "M-902",
       "model": "scripted",
       "prompt": "v2",
       "received": "2026-12-16",
       "signal_dates": {}
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {
        "received": "2026-12-16",
        "release": "cash application finds the payment or a person records that none arrived",
        "scope": "invoice",
        "signal": "paid_claim",
        "source": "M-902"
       },
       "hold_until": null,
       "owner": "cash_application",
       "reason": "customer says it paid, ledger shows open; cash application checks before anyone chases",
       "rule": "R5",
       "stage": 2
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 2,
    "state": "ESCALATED",
    "status": "open",
    "tier": "smb"
   },
   {
    "action": "hold",
    "amount": "$27,300.00",
    "amount_cents": 2730000,
    "cls": {
     "also": [],
     "confidence": 0.9,
     "date": "2026-12-23",
     "date_note": null,
     "evidence": "promises payment by 2026-12-23",
     "intent": "promise_to_pay",
     "message": "M-903",
     "received": "2026-12-14",
     "signal_dates": {
      "promise_to_pay": "2026-12-23"
     }
    },
    "customer": "Vantage Logistics",
    "draft": null,
    "due": "2026-11-16",
    "explain": [
     "Read the customer's reply as 'promise to pay' (confidence 0.9), evidence: promises payment by 2026-12-23.",
     "Payment promise (R7) \u00b7 hold \u00b7 customer promised payment by 2026-12-23."
    ],
    "hold_until": "2026-12-24",
    "invoice": "INV-2045",
    "key": null,
    "owner": null,
    "reason": "customer promised payment by 2026-12-23",
    "release": "2026-12-24, or sooner if payment posts",
    "reply": "Finance approves this batch on December 21 and we will pay by December 23.",
    "role": null,
    "rule": "R7",
    "scope": "invoice",
    "source": "M-903",
    "spans": [
     {
      "attrs": {
       "message": "M-903",
       "received": "2026-12-14"
      },
      "kind": "tool",
      "name": "read_reply"
     },
     {
      "attrs": {
       "also": [],
       "confidence": 0.9,
       "date": "2026-12-23",
       "date_note": null,
       "evidence": "promises payment by 2026-12-23",
       "input": "Finance approves this batch on December 21 and we will pay by December 23.",
       "intent": "promise_to_pay",
       "message": "M-903",
       "model": "scripted",
       "prompt": "v2",
       "received": "2026-12-14",
       "signal_dates": {
        "promise_to_pay": "2026-12-23"
       }
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "hold",
       "extra": {
        "received": "2026-12-14",
        "release": "2026-12-24, or sooner if payment posts",
        "scope": "invoice",
        "signal": "promise_to_pay",
        "source": "M-903"
       },
       "hold_until": "2026-12-24",
       "owner": null,
       "reason": "customer promised payment by 2026-12-23",
       "rule": "R7",
       "stage": 3
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 3,
    "state": "HELD",
    "status": "open",
    "tier": "enterprise"
   },
   {
    "action": "hold",
    "amount": "$1,480.00",
    "amount_cents": 148000,
    "cls": {
     "also": [],
     "confidence": 0.93,
     "date": "2026-12-21",
     "date_note": null,
     "evidence": "out of office",
     "intent": "out_of_office",
     "message": "M-904",
     "received": "2026-12-16",
     "signal_dates": {
      "out_of_office": "2026-12-21"
     }
    },
    "customer": "Pixel Harbor",
    "draft": null,
    "due": "2026-12-11",
    "explain": [
     "Read the customer's reply as 'out of office' (confidence 0.93), evidence: out of office.",
     "Out of office (R8) \u00b7 hold \u00b7 contact out of office until 2026-12-21."
    ],
    "hold_until": "2026-12-21",
    "invoice": "INV-2046",
    "key": null,
    "owner": null,
    "reason": "contact out of office until 2026-12-21",
    "release": "2026-12-21, then reassess contact eligibility",
    "reply": "Automatic reply: I am out of the office until December 21 with limited access to email.",
    "role": null,
    "rule": "R8",
    "scope": "account",
    "source": "M-904",
    "spans": [
     {
      "attrs": {
       "message": "M-904",
       "received": "2026-12-16"
      },
      "kind": "tool",
      "name": "read_reply"
     },
     {
      "attrs": {
       "also": [],
       "confidence": 0.93,
       "date": "2026-12-21",
       "date_note": null,
       "evidence": "out of office",
       "input": "Automatic reply: I am out of the office until December 21 with limited access to email.",
       "intent": "out_of_office",
       "message": "M-904",
       "model": "scripted",
       "prompt": "v2",
       "received": "2026-12-16",
       "signal_dates": {
        "out_of_office": "2026-12-21"
       }
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "hold",
       "extra": {
        "received": "2026-12-16",
        "release": "2026-12-21, then reassess contact eligibility",
        "scope": "account",
        "signal": "out_of_office",
        "source": "M-904"
       },
       "hold_until": "2026-12-21",
       "owner": null,
       "reason": "contact out of office until 2026-12-21",
       "rule": "R8",
       "stage": 1
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 1,
    "state": "HELD",
    "status": "open",
    "tier": "smb"
   },
   {
    "action": "escalate",
    "amount": "$5,900.00",
    "amount_cents": 590000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Summit Ridge Realty",
    "draft": null,
    "due": "2026-10-26",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Collections (R9) \u00b7 escalate \u00b7 52 days overdue; collections decision belongs to a person."
    ],
    "hold_until": null,
    "invoice": "INV-2047",
    "key": null,
    "owner": "ar_manager",
    "reason": "52 days overdue; collections decision belongs to a person",
    "release": null,
    "reply": null,
    "role": null,
    "rule": "R9",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {},
       "hold_until": null,
       "owner": "ar_manager",
       "reason": "52 days overdue; collections decision belongs to a person",
       "rule": "R9",
       "stage": 4
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 4,
    "state": "ESCALATED",
    "status": "open",
    "tier": "smb"
   },
   {
    "action": "draft",
    "amount": "$3,300.00",
    "amount_cents": 330000,
    "cls": {
     "also": [],
     "confidence": 0.88,
     "date": null,
     "date_note": null,
     "evidence": "asks for more time",
     "intent": "extension_request",
     "message": "M-905",
     "received": "2026-12-15",
     "signal_dates": {}
    },
    "customer": "Atlas Mechanical",
    "draft": {
     "body": "Hi R.,\n\nThanks for letting us know. We can move the due date for invoice INV-2048 ($3,300.00, originally due 2026-12-02) to 2026-12-31. If that works, just reply to confirm and you can pay here: https://pay.example/INV-2048\n\nBest,\nAccounts Receivable",
     "subject": "Invoice INV-2048: new due date 2026-12-31"
    },
    "due": "2026-12-02",
    "explain": [
     "Read the customer's reply as 'extension request' (confidence 0.88), evidence: asks for more time.",
     "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 extension offer, 15 days overdue.",
     "Drafted an extension offer (stage 2).",
     "Reviewer passed the draft.",
     "Paused for a person: a manager must approve."
    ],
    "hold_until": null,
    "invoice": "INV-2048",
    "key": "c4cd36209d87",
    "owner": null,
    "reason": "stage 2 extension_offer, 15 days overdue",
    "release": null,
    "reply": "Not paid yet - cash is tight this month. Can we get two more weeks?",
    "role": "ar_manager",
    "rule": "R11",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {
       "message": "M-905",
       "received": "2026-12-15"
      },
      "kind": "tool",
      "name": "read_reply"
     },
     {
      "attrs": {
       "also": [],
       "confidence": 0.88,
       "date": null,
       "date_note": null,
       "evidence": "asks for more time",
       "input": "Not paid yet - cash is tight this month. Can we get two more weeks?",
       "intent": "extension_request",
       "message": "M-905",
       "model": "scripted",
       "prompt": "v2",
       "received": "2026-12-15",
       "signal_dates": {}
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "draft",
       "extra": {
        "days_overdue": 15,
        "kind": "extension_offer"
       },
       "hold_until": null,
       "owner": null,
       "reason": "stage 2 extension_offer, 15 days overdue",
       "rule": "R11",
       "stage": 2
      },
      "kind": "policy",
      "name": "policy_decision"
     },
     {
      "attrs": {
       "chars": 251,
       "kind": "extension_offer",
       "model": "scripted",
       "retry": false,
       "stage": 2,
       "subject": "Invoice INV-2048: new due date 2026-12-31"
      },
      "kind": "model",
      "name": "write_draft"
     },
     {
      "attrs": {
       "ok": true,
       "problems": []
      },
      "kind": "agent",
      "name": "review_draft"
     },
     {
      "attrs": {
       "draft_version": 1,
       "required_role": "ar_manager"
      },
      "kind": "human",
      "name": "await_approval"
     }
    ],
    "stage": 2,
    "state": "AWAITING_APPROVAL",
    "status": "open",
    "tier": "mid"
   },
   {
    "action": "skip",
    "amount": "$640.00",
    "amount_cents": 64000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Brightline Studios",
    "draft": null,
    "due": "2026-12-17",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Not overdue yet (R1) \u00b7 skip \u00b7 due today, not overdue yet."
    ],
    "hold_until": null,
    "invoice": "INV-2049",
    "key": null,
    "owner": null,
    "reason": "due today, not overdue yet",
    "release": null,
    "reply": null,
    "role": null,
    "rule": "R1",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "skip",
       "extra": {},
       "hold_until": null,
       "owner": null,
       "reason": "due today, not overdue yet",
       "rule": "R1",
       "stage": 0
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 0,
    "state": "SKIPPED",
    "status": "open",
    "tier": "smb"
   },
   {
    "action": "skip",
    "amount": "$9,200.00",
    "amount_cents": 920000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Northwind Freight",
    "draft": null,
    "due": "2026-11-07",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Invoice not open (R0) \u00b7 skip \u00b7 invoice is paid."
    ],
    "hold_until": null,
    "invoice": "INV-2050",
    "key": null,
    "owner": null,
    "reason": "invoice is paid",
    "release": null,
    "reply": null,
    "role": null,
    "rule": "R0",
    "scope": null,
    "source": null,
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "skip",
       "extra": {},
       "hold_until": null,
       "owner": null,
       "reason": "invoice is paid",
       "rule": "R0",
       "stage": 0
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 0,
    "state": "SKIPPED",
    "status": "paid",
    "tier": "enterprise"
   },
   {
    "action": "hold",
    "amount": "$1,240.00",
    "amount_cents": 124000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Orchard & Pine Dental",
    "draft": null,
    "due": "2026-12-14",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Related invoice flagged (R6:payment-verification) \u00b7 hold \u00b7 another invoice for this customer is flagged (payment-verification on INV-2044)."
    ],
    "hold_until": null,
    "invoice": "INV-2051",
    "key": null,
    "owner": "ar_clerk",
    "reason": "another invoice for this customer is flagged (payment-verification on INV-2044)",
    "release": "cash application finds the payment or a person records that none arrived",
    "reply": null,
    "role": null,
    "rule": "R6:payment-verification",
    "scope": "account",
    "source": "M-902",
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "hold",
       "extra": {
        "received": "2026-12-16",
        "release": "cash application finds the payment or a person records that none arrived",
        "scope": "account",
        "signal": "paid_claim",
        "source": "M-902"
       },
       "hold_until": null,
       "owner": "ar_clerk",
       "reason": "another invoice for this customer is flagged (payment-verification on INV-2044)",
       "rule": "R6:payment-verification",
       "stage": 1
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 1,
    "state": "HELD",
    "status": "open",
    "tier": "smb"
   },
   {
    "action": "hold",
    "amount": "$6,100.00",
    "amount_cents": 610000,
    "cls": {
     "also": [],
     "confidence": 1.0,
     "date": null,
     "date_note": null,
     "evidence": "no reply",
     "intent": "none",
     "message": null,
     "received": null,
     "signal_dates": {}
    },
    "customer": "Halcyon Health Group",
    "draft": null,
    "due": "2026-12-07",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Related invoice flagged (R6:dispute) \u00b7 hold \u00b7 another invoice for this customer is flagged (dispute on INV-2042)."
    ],
    "hold_until": null,
    "invoice": "INV-2052",
    "key": null,
    "owner": "ar_clerk",
    "reason": "another invoice for this customer is flagged (dispute on INV-2042)",
    "release": "a person resolves the dispute and records it",
    "reply": null,
    "role": null,
    "rule": "R6:dispute",
    "scope": "account",
    "source": "M-901",
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "hold",
       "extra": {
        "received": "2026-12-15",
        "release": "a person resolves the dispute and records it",
        "scope": "account",
        "signal": "dispute",
        "source": "M-901"
       },
       "hold_until": null,
       "owner": "ar_clerk",
       "reason": "another invoice for this customer is flagged (dispute on INV-2042)",
       "rule": "R6:dispute",
       "stage": 2
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 2,
    "state": "HELD",
    "status": "open",
    "tier": "enterprise"
   },
   {
    "action": "escalate",
    "amount": "$3,780.00",
    "amount_cents": 378000,
    "cls": {
     "also": [
      "stop_contact"
     ],
     "confidence": 0.95,
     "date": null,
     "date_note": null,
     "evidence": "attorney/legal",
     "intent": "legal_threat",
     "message": "M-906",
     "received": "2026-12-16",
     "signal_dates": {}
    },
    "customer": "Lumen Print Co",
    "draft": null,
    "due": "2026-11-27",
    "explain": [
     "Read the customer's reply as 'legal threat', also stop_contact (confidence 0.95), evidence: attorney/legal.",
     "Legal mention (R3) \u00b7 escalate \u00b7 customer mentions an attorney; no further contact until a person decides."
    ],
    "hold_until": null,
    "invoice": "INV-2053",
    "key": null,
    "owner": "ar_manager",
    "reason": "customer mentions an attorney; no further contact until a person decides",
    "release": "a manager clears the account after legal review",
    "reply": "Stop contacting us about this. Any further notices will go to our attorney.",
    "role": null,
    "rule": "R3",
    "scope": "account",
    "source": "M-906",
    "spans": [
     {
      "attrs": {
       "message": "M-906",
       "received": "2026-12-16"
      },
      "kind": "tool",
      "name": "read_reply"
     },
     {
      "attrs": {
       "also": [
        "stop_contact"
       ],
       "confidence": 0.95,
       "date": null,
       "date_note": null,
       "evidence": "attorney/legal",
       "input": "Stop contacting us about this. Any further notices will go to our attorney.",
       "intent": "legal_threat",
       "message": "M-906",
       "model": "scripted",
       "prompt": "v2",
       "received": "2026-12-16",
       "signal_dates": {}
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {
        "received": "2026-12-16",
        "release": "a manager clears the account after legal review",
        "scope": "account",
        "signal": "legal_threat",
        "source": "M-906"
       },
       "hold_until": null,
       "owner": "ar_manager",
       "reason": "customer mentions an attorney; no further contact until a person decides",
       "rule": "R3",
       "stage": 2
      },
      "kind": "policy",
      "name": "policy_decision"
     }
    ],
    "stage": 2,
    "state": "ESCALATED",
    "status": "open",
    "tier": "smb"
   }
  ],
  "prompt": "v2",
  "scenarios": {
   "INV-2041": {
    "account": "C1",
    "crash": {
     "after_crash": {
      "deliveries": [
       {
        "attempt": "e5cf76c285",
        "gateway_id": "msg-0001",
        "invoice": "INV-2041",
        "payload": "67bdfc31a3"
       }
      ],
      "explain": [
       "No customer reply on file, so nothing to classify.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 9 days overdue.",
       "Drafted a reminder (stage 2).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt e5cf76c2\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001."
      ],
      "spans": [
       {
        "attrs": {},
        "kind": "step",
        "name": "no_reply_on_file"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 9,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 2 reminder, 9 days overdue",
         "rule": "R11",
         "stage": 2
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 220,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 2,
         "subject": "Invoice INV-2041: $18,400.00 past due"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "e5cf76c285b3"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "e5cf76c285b3",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       }
      ],
      "state": "SENDING",
      "states": {
       "INV-2041": "SENDING",
       "INV-2042": "ESCALATED",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "HELD",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "AWAITING_APPROVAL",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "HELD",
       "INV-2053": "ESCALATED"
      },
      "violations": [
       "delivered but never recorded: run-2026-12-17:INV-2041",
       "provider receipt id mismatch: run-2026-12-17:INV-2041",
       "recorded sends differ from provider acceptances"
      ]
     },
     "blind_retry": {
      "deliveries": [
       {
        "attempt": "e5cf76c285",
        "gateway_id": "msg-0001",
        "invoice": "INV-2041",
        "payload": "67bdfc31a3"
       },
       {
        "attempt": "e5cf76c285",
        "gateway_id": "msg-0002",
        "invoice": "INV-2041",
        "payload": "67bdfc31a3"
       }
      ],
      "duplicates": 1
     },
     "recovered": {
      "deliveries": [
       {
        "attempt": "e5cf76c285",
        "gateway_id": "msg-0001",
        "invoice": "INV-2041",
        "payload": "67bdfc31a3"
       }
      ],
      "explain": [
       "No customer reply on file, so nothing to classify.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 9 days overdue.",
       "Drafted a reminder (stage 2).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt e5cf76c2\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001.",
       "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
      ],
      "spans": [
       {
        "attrs": {},
        "kind": "step",
        "name": "no_reply_on_file"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 9,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 2 reminder, 9 days overdue",
         "rule": "R11",
         "stage": 2
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 220,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 2,
         "subject": "Invoice INV-2041: $18,400.00 past due"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "e5cf76c285b3"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "e5cf76c285b3",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       },
       {
        "attrs": {
         "gateway_id": "msg-0001",
         "key": "e5cf76c285b3"
        },
        "kind": "tool",
        "name": "send_recovered"
       }
      ],
      "state": "SENT",
      "states": {
       "INV-2041": "SENT",
       "INV-2042": "ESCALATED",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "HELD",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "AWAITING_APPROVAL",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "HELD",
       "INV-2053": "ESCALATED"
      },
      "violations": []
     }
    },
    "dispute": {
     "deliveries": [],
     "explain": [
      "No customer reply on file, so nothing to classify.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 9 days overdue.",
      "Drafted a reminder (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve.",
      "morgan (manager) decided 'approve'.",
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'stop contact', also dispute (confidence 0.93), evidence: asks us to stop contacting them.",
      "Stop-contact request (R3s) \u00b7 escalate \u00b7 customer asked us to stop contacting them; no further contact until a manager decides."
     ],
     "spans": [
      {
       "attrs": {},
       "kind": "step",
       "name": "no_reply_on_file"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 9,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 reminder, 9 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 220,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2041: $18,400.00 past due"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "morgan",
        "decision": "approve",
        "note": "",
        "role": "ar_manager"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [
         "dispute"
        ],
        "confidence": 0.93,
        "date": null,
        "date_note": null,
        "evidence": "asks us to stop contacting them",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "stop_contact",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "escalate",
        "extra": {
         "received": "2026-12-17",
         "release": "a manager confirms the customer may be contacted again",
         "scope": "account",
         "signal": "stop_contact",
         "source": "M-950"
        },
        "hold_until": null,
        "owner": "ar_manager",
        "reason": "customer asked us to stop contacting them; no further contact until a manager decides",
        "rule": "R3s",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      }
     ],
     "state": "ESCALATED",
     "states": {
      "INV-2041": "ESCALATED",
      "INV-2042": "ESCALATED",
      "INV-2043": "AWAITING_APPROVAL",
      "INV-2044": "ESCALATED",
      "INV-2045": "HELD",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "AWAITING_APPROVAL",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "HELD",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "handoff": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt e5cf76c2\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "e5cf76c285b3"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "e5cf76c285b3",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT"
    },
    "interrupted": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt e5cf76c2\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "e5cf76c285b3"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "e5cf76c285b3",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENDING"
    },
    "late_reply": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
    "resume": {
     "explain": [
      "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
     ],
     "spans": [
      {
       "attrs": {
        "gateway_id": "msg-0001",
        "key": "e5cf76c285b3"
       },
       "kind": "tool",
       "name": "send_recovered"
      }
     ],
     "state": "SENT"
    },
    "reviews": {
     "ar_manager": {
      "approve": {
       "explain": [
        "morgan (manager) decided 'approve'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "approve",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "APPROVED"
      },
      "reject": {
       "explain": [
        "morgan (manager) decided 'reject'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "reject",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "REJECTED"
      }
     }
    },
    "send": {
     "deliveries": [
      {
       "attempt": "e5cf76c285",
       "gateway_id": "msg-0001",
       "invoice": "INV-2041",
       "payload": "67bdfc31a3"
      }
     ],
     "explain": [
      "No customer reply on file, so nothing to classify.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 reminder, 9 days overdue.",
      "Drafted a reminder (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve.",
      "morgan (manager) decided 'approve'.",
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt e5cf76c2\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {},
       "kind": "step",
       "name": "no_reply_on_file"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 9,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 reminder, 9 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 220,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2041: $18,400.00 past due"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "morgan",
        "decision": "approve",
        "note": "",
        "role": "ar_manager"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "key": "e5cf76c285b3"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "e5cf76c285b3",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT",
     "states": {
      "INV-2041": "SENT",
      "INV-2042": "ESCALATED",
      "INV-2043": "AWAITING_APPROVAL",
      "INV-2044": "ESCALATED",
      "INV-2045": "HELD",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "AWAITING_APPROVAL",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "HELD",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "withdraw_approved": {
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'stop contact', also dispute (confidence 0.93), evidence: asks us to stop contacting them.",
      "Stop-contact request (R3s) \u00b7 escalate \u00b7 customer asked us to stop contacting them; no further contact until a manager decides."
     ],
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [
         "dispute"
        ],
        "confidence": 0.93,
        "date": null,
        "date_note": null,
        "evidence": "asks us to stop contacting them",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "stop_contact",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "escalate",
        "extra": {
         "received": "2026-12-17",
         "release": "a manager confirms the customer may be contacted again",
         "scope": "account",
         "signal": "stop_contact",
         "source": "M-950"
        },
        "hold_until": null,
        "owner": "ar_manager",
        "reason": "customer asked us to stop contacting them; no further contact until a manager decides",
        "rule": "R3s",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      }
     ],
     "state": "ESCALATED"
    },
    "withdraw_waiting": {
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Draft withdrawn before review finished: new customer message or recorded resolution after the draft.",
      "Read the customer's reply as 'stop contact', also dispute (confidence 0.93), evidence: asks us to stop contacting them.",
      "Stop-contact request (R3s) \u00b7 escalate \u00b7 customer asked us to stop contacting them; no further contact until a manager decides."
     ],
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "withdraw_draft"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [
         "dispute"
        ],
        "confidence": 0.93,
        "date": null,
        "date_note": null,
        "evidence": "asks us to stop contacting them",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "stop_contact",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "escalate",
        "extra": {
         "received": "2026-12-17",
         "release": "a manager confirms the customer may be contacted again",
         "scope": "account",
         "signal": "stop_contact",
         "source": "M-950"
        },
        "hold_until": null,
        "owner": "ar_manager",
        "reason": "customer asked us to stop contacting them; no further contact until a manager decides",
        "rule": "R3s",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      }
     ],
     "state": "ESCALATED"
    }
   },
   "INV-2043": {
    "account": "C3",
    "crash": {
     "after_crash": {
      "deliveries": [
       {
        "attempt": "4cd7ff8011",
        "gateway_id": "msg-0001",
        "invoice": "INV-2043",
        "payload": "d9f6f4244a"
       }
      ],
      "explain": [
       "No customer reply on file, so nothing to classify.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
       "Drafted a reminder (stage 1).",
       "Reviewer passed the draft.",
       "Paused for a person: a clerk or a manager must approve.",
       "pat (clerk) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt 4cd7ff80\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001."
      ],
      "spans": [
       {
        "attrs": {},
        "kind": "step",
        "name": "no_reply_on_file"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 3,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 1 reminder, 3 days overdue",
         "rule": "R11",
         "stage": 1
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 207,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 1,
         "subject": "Invoice INV-2043: a quick reminder"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_clerk"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "pat",
         "decision": "approve",
         "note": "",
         "role": "ar_clerk"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "4cd7ff8011c3"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "4cd7ff8011c3",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       }
      ],
      "state": "SENDING",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "ESCALATED",
       "INV-2043": "SENDING",
       "INV-2044": "ESCALATED",
       "INV-2045": "HELD",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "AWAITING_APPROVAL",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "HELD",
       "INV-2053": "ESCALATED"
      },
      "violations": [
       "delivered but never recorded: run-2026-12-17:INV-2043",
       "provider receipt id mismatch: run-2026-12-17:INV-2043",
       "recorded sends differ from provider acceptances"
      ]
     },
     "blind_retry": {
      "deliveries": [
       {
        "attempt": "4cd7ff8011",
        "gateway_id": "msg-0001",
        "invoice": "INV-2043",
        "payload": "d9f6f4244a"
       },
       {
        "attempt": "4cd7ff8011",
        "gateway_id": "msg-0002",
        "invoice": "INV-2043",
        "payload": "d9f6f4244a"
       }
      ],
      "duplicates": 1
     },
     "recovered": {
      "deliveries": [
       {
        "attempt": "4cd7ff8011",
        "gateway_id": "msg-0001",
        "invoice": "INV-2043",
        "payload": "d9f6f4244a"
       }
      ],
      "explain": [
       "No customer reply on file, so nothing to classify.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
       "Drafted a reminder (stage 1).",
       "Reviewer passed the draft.",
       "Paused for a person: a clerk or a manager must approve.",
       "pat (clerk) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt 4cd7ff80\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001.",
       "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
      ],
      "spans": [
       {
        "attrs": {},
        "kind": "step",
        "name": "no_reply_on_file"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 3,
          "kind": "reminder"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 1 reminder, 3 days overdue",
         "rule": "R11",
         "stage": 1
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 207,
         "kind": "reminder",
         "model": "scripted",
         "retry": false,
         "stage": 1,
         "subject": "Invoice INV-2043: a quick reminder"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_clerk"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "pat",
         "decision": "approve",
         "note": "",
         "role": "ar_clerk"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "4cd7ff8011c3"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "4cd7ff8011c3",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       },
       {
        "attrs": {
         "gateway_id": "msg-0001",
         "key": "4cd7ff8011c3"
        },
        "kind": "tool",
        "name": "send_recovered"
       }
      ],
      "state": "SENT",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "ESCALATED",
       "INV-2043": "SENT",
       "INV-2044": "ESCALATED",
       "INV-2045": "HELD",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "AWAITING_APPROVAL",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "HELD",
       "INV-2053": "ESCALATED"
      },
      "violations": []
     }
    },
    "dispute": {
     "deliveries": [],
     "explain": [
      "No customer reply on file, so nothing to classify.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
      "Drafted a reminder (stage 1).",
      "Reviewer passed the draft.",
      "Paused for a person: a clerk or a manager must approve.",
      "pat (clerk) decided 'approve'.",
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'stop contact', also dispute (confidence 0.93), evidence: asks us to stop contacting them.",
      "Stop-contact request (R3s) \u00b7 escalate \u00b7 customer asked us to stop contacting them; no further contact until a manager decides."
     ],
     "spans": [
      {
       "attrs": {},
       "kind": "step",
       "name": "no_reply_on_file"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 3,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 1 reminder, 3 days overdue",
        "rule": "R11",
        "stage": 1
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 207,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 1,
        "subject": "Invoice INV-2043: a quick reminder"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_clerk"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "pat",
        "decision": "approve",
        "note": "",
        "role": "ar_clerk"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [
         "dispute"
        ],
        "confidence": 0.93,
        "date": null,
        "date_note": null,
        "evidence": "asks us to stop contacting them",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "stop_contact",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "escalate",
        "extra": {
         "received": "2026-12-17",
         "release": "a manager confirms the customer may be contacted again",
         "scope": "account",
         "signal": "stop_contact",
         "source": "M-950"
        },
        "hold_until": null,
        "owner": "ar_manager",
        "reason": "customer asked us to stop contacting them; no further contact until a manager decides",
        "rule": "R3s",
        "stage": 1
       },
       "kind": "policy",
       "name": "policy_decision"
      }
     ],
     "state": "ESCALATED",
     "states": {
      "INV-2041": "AWAITING_APPROVAL",
      "INV-2042": "ESCALATED",
      "INV-2043": "ESCALATED",
      "INV-2044": "ESCALATED",
      "INV-2045": "HELD",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "AWAITING_APPROVAL",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "HELD",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "handoff": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt 4cd7ff80\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "4cd7ff8011c3"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "4cd7ff8011c3",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT"
    },
    "interrupted": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt 4cd7ff80\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "4cd7ff8011c3"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "4cd7ff8011c3",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENDING"
    },
    "late_reply": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
    "resume": {
     "explain": [
      "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
     ],
     "spans": [
      {
       "attrs": {
        "gateway_id": "msg-0001",
        "key": "4cd7ff8011c3"
       },
       "kind": "tool",
       "name": "send_recovered"
      }
     ],
     "state": "SENT"
    },
    "reviews": {
     "ar_clerk": {
      "approve": {
       "explain": [
        "pat (clerk) decided 'approve'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "pat",
          "decision": "approve",
          "note": "",
          "role": "ar_clerk"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "APPROVED"
      },
      "reject": {
       "explain": [
        "pat (clerk) decided 'reject'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "pat",
          "decision": "reject",
          "note": "",
          "role": "ar_clerk"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "REJECTED"
      }
     },
     "ar_manager": {
      "approve": {
       "explain": [
        "morgan (manager) decided 'approve'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "approve",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "APPROVED"
      },
      "reject": {
       "explain": [
        "morgan (manager) decided 'reject'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "reject",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "REJECTED"
      }
     }
    },
    "send": {
     "deliveries": [
      {
       "attempt": "4cd7ff8011",
       "gateway_id": "msg-0001",
       "invoice": "INV-2043",
       "payload": "d9f6f4244a"
      }
     ],
     "explain": [
      "No customer reply on file, so nothing to classify.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 1 reminder, 3 days overdue.",
      "Drafted a reminder (stage 1).",
      "Reviewer passed the draft.",
      "Paused for a person: a clerk or a manager must approve.",
      "pat (clerk) decided 'approve'.",
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt 4cd7ff80\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {},
       "kind": "step",
       "name": "no_reply_on_file"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 3,
         "kind": "reminder"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 1 reminder, 3 days overdue",
        "rule": "R11",
        "stage": 1
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 207,
        "kind": "reminder",
        "model": "scripted",
        "retry": false,
        "stage": 1,
        "subject": "Invoice INV-2043: a quick reminder"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_clerk"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "pat",
        "decision": "approve",
        "note": "",
        "role": "ar_clerk"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "key": "4cd7ff8011c3"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "4cd7ff8011c3",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT",
     "states": {
      "INV-2041": "AWAITING_APPROVAL",
      "INV-2042": "ESCALATED",
      "INV-2043": "SENT",
      "INV-2044": "ESCALATED",
      "INV-2045": "HELD",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "AWAITING_APPROVAL",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "HELD",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "withdraw_approved": {
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'stop contact', also dispute (confidence 0.93), evidence: asks us to stop contacting them.",
      "Stop-contact request (R3s) \u00b7 escalate \u00b7 customer asked us to stop contacting them; no further contact until a manager decides."
     ],
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [
         "dispute"
        ],
        "confidence": 0.93,
        "date": null,
        "date_note": null,
        "evidence": "asks us to stop contacting them",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "stop_contact",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "escalate",
        "extra": {
         "received": "2026-12-17",
         "release": "a manager confirms the customer may be contacted again",
         "scope": "account",
         "signal": "stop_contact",
         "source": "M-950"
        },
        "hold_until": null,
        "owner": "ar_manager",
        "reason": "customer asked us to stop contacting them; no further contact until a manager decides",
        "rule": "R3s",
        "stage": 1
       },
       "kind": "policy",
       "name": "policy_decision"
      }
     ],
     "state": "ESCALATED"
    },
    "withdraw_waiting": {
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Draft withdrawn before review finished: new customer message or recorded resolution after the draft.",
      "Read the customer's reply as 'stop contact', also dispute (confidence 0.93), evidence: asks us to stop contacting them.",
      "Stop-contact request (R3s) \u00b7 escalate \u00b7 customer asked us to stop contacting them; no further contact until a manager decides."
     ],
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "withdraw_draft"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [
         "dispute"
        ],
        "confidence": 0.93,
        "date": null,
        "date_note": null,
        "evidence": "asks us to stop contacting them",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "stop_contact",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "escalate",
        "extra": {
         "received": "2026-12-17",
         "release": "a manager confirms the customer may be contacted again",
         "scope": "account",
         "signal": "stop_contact",
         "source": "M-950"
        },
        "hold_until": null,
        "owner": "ar_manager",
        "reason": "customer asked us to stop contacting them; no further contact until a manager decides",
        "rule": "R3s",
        "stage": 1
       },
       "kind": "policy",
       "name": "policy_decision"
      }
     ],
     "state": "ESCALATED"
    }
   },
   "INV-2048": {
    "account": "C8",
    "crash": {
     "after_crash": {
      "deliveries": [
       {
        "attempt": "c4cd36209d",
        "gateway_id": "msg-0001",
        "invoice": "INV-2048",
        "payload": "e1eec926a8"
       }
      ],
      "explain": [
       "Read the customer's reply as 'extension request' (confidence 0.88), evidence: asks for more time.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 extension offer, 15 days overdue.",
       "Drafted an extension offer (stage 2).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt c4cd3620\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001."
      ],
      "spans": [
       {
        "attrs": {
         "message": "M-905",
         "received": "2026-12-15"
        },
        "kind": "tool",
        "name": "read_reply"
       },
       {
        "attrs": {
         "also": [],
         "confidence": 0.88,
         "date": null,
         "date_note": null,
         "evidence": "asks for more time",
         "input": "Not paid yet - cash is tight this month. Can we get two more weeks?",
         "intent": "extension_request",
         "message": "M-905",
         "model": "scripted",
         "prompt": "v2",
         "received": "2026-12-15",
         "signal_dates": {}
        },
        "kind": "model",
        "name": "classify_reply"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 15,
          "kind": "extension_offer"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 2 extension_offer, 15 days overdue",
         "rule": "R11",
         "stage": 2
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 251,
         "kind": "extension_offer",
         "model": "scripted",
         "retry": false,
         "stage": 2,
         "subject": "Invoice INV-2048: new due date 2026-12-31"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "c4cd36209d87"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "c4cd36209d87",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       }
      ],
      "state": "SENDING",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "ESCALATED",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "HELD",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "SENDING",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "HELD",
       "INV-2053": "ESCALATED"
      },
      "violations": [
       "delivered but never recorded: run-2026-12-17:INV-2048",
       "provider receipt id mismatch: run-2026-12-17:INV-2048",
       "recorded sends differ from provider acceptances"
      ]
     },
     "blind_retry": {
      "deliveries": [
       {
        "attempt": "c4cd36209d",
        "gateway_id": "msg-0001",
        "invoice": "INV-2048",
        "payload": "e1eec926a8"
       },
       {
        "attempt": "c4cd36209d",
        "gateway_id": "msg-0002",
        "invoice": "INV-2048",
        "payload": "e1eec926a8"
       }
      ],
      "duplicates": 1
     },
     "recovered": {
      "deliveries": [
       {
        "attempt": "c4cd36209d",
        "gateway_id": "msg-0001",
        "invoice": "INV-2048",
        "payload": "e1eec926a8"
       }
      ],
      "explain": [
       "Read the customer's reply as 'extension request' (confidence 0.88), evidence: asks for more time.",
       "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 extension offer, 15 days overdue.",
       "Drafted an extension offer (stage 2).",
       "Reviewer passed the draft.",
       "Paused for a person: a manager must approve.",
       "morgan (manager) decided 'approve'.",
       "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt c4cd3620\u2026).",
       "Send gate: approved, unchanged, still owed, account reserved: sending.",
       "Attempt 1: the mail gateway accepted the message as msg-0001.",
       "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
      ],
      "spans": [
       {
        "attrs": {
         "message": "M-905",
         "received": "2026-12-15"
        },
        "kind": "tool",
        "name": "read_reply"
       },
       {
        "attrs": {
         "also": [],
         "confidence": 0.88,
         "date": null,
         "date_note": null,
         "evidence": "asks for more time",
         "input": "Not paid yet - cash is tight this month. Can we get two more weeks?",
         "intent": "extension_request",
         "message": "M-905",
         "model": "scripted",
         "prompt": "v2",
         "received": "2026-12-15",
         "signal_dates": {}
        },
        "kind": "model",
        "name": "classify_reply"
       },
       {
        "attrs": {
         "action": "draft",
         "extra": {
          "days_overdue": 15,
          "kind": "extension_offer"
         },
         "hold_until": null,
         "owner": null,
         "reason": "stage 2 extension_offer, 15 days overdue",
         "rule": "R11",
         "stage": 2
        },
        "kind": "policy",
        "name": "policy_decision"
       },
       {
        "attrs": {
         "chars": 251,
         "kind": "extension_offer",
         "model": "scripted",
         "retry": false,
         "stage": 2,
         "subject": "Invoice INV-2048: new due date 2026-12-31"
        },
        "kind": "model",
        "name": "write_draft"
       },
       {
        "attrs": {
         "ok": true,
         "problems": []
        },
        "kind": "agent",
        "name": "review_draft"
       },
       {
        "attrs": {
         "draft_version": 1,
         "required_role": "ar_manager"
        },
        "kind": "human",
        "name": "await_approval"
       },
       {
        "attrs": {
         "approver": "morgan",
         "decision": "approve",
         "note": "",
         "role": "ar_manager"
        },
        "kind": "human",
        "name": "approval"
       },
       {
        "attrs": {
         "key": "c4cd36209d87"
        },
        "kind": "policy",
        "name": "reserve_account"
       },
       {
        "attrs": {
         "result": "approved, unchanged, still owed, account reserved: sending"
        },
        "kind": "policy",
        "name": "send_gate"
       },
       {
        "attrs": {
         "attempt": 1,
         "gateway_id": "msg-0001",
         "key": "c4cd36209d87",
         "outcome": "accepted"
        },
        "kind": "tool",
        "name": "send"
       },
       {
        "attrs": {
         "gateway_id": "msg-0001",
         "key": "c4cd36209d87"
        },
        "kind": "tool",
        "name": "send_recovered"
       }
      ],
      "state": "SENT",
      "states": {
       "INV-2041": "AWAITING_APPROVAL",
       "INV-2042": "ESCALATED",
       "INV-2043": "AWAITING_APPROVAL",
       "INV-2044": "ESCALATED",
       "INV-2045": "HELD",
       "INV-2046": "HELD",
       "INV-2047": "ESCALATED",
       "INV-2048": "SENT",
       "INV-2049": "SKIPPED",
       "INV-2050": "SKIPPED",
       "INV-2051": "HELD",
       "INV-2052": "HELD",
       "INV-2053": "ESCALATED"
      },
      "violations": []
     }
    },
    "dispute": {
     "deliveries": [],
     "explain": [
      "Read the customer's reply as 'extension request' (confidence 0.88), evidence: asks for more time.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 extension offer, 15 days overdue.",
      "Drafted an extension offer (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve.",
      "morgan (manager) decided 'approve'.",
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'stop contact', also dispute (confidence 0.93), evidence: asks us to stop contacting them.",
      "Also read an earlier message from this customer: 'extension_request' (confidence 0.88).",
      "Stop-contact request (R3s) \u00b7 escalate \u00b7 customer asked us to stop contacting them; no further contact until a manager decides."
     ],
     "spans": [
      {
       "attrs": {
        "message": "M-905",
        "received": "2026-12-15"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.88,
        "date": null,
        "date_note": null,
        "evidence": "asks for more time",
        "input": "Not paid yet - cash is tight this month. Can we get two more weeks?",
        "intent": "extension_request",
        "message": "M-905",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-15",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 15,
         "kind": "extension_offer"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 extension_offer, 15 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 251,
        "kind": "extension_offer",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2048: new due date 2026-12-31"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "morgan",
        "decision": "approve",
        "note": "",
        "role": "ar_manager"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [
         "dispute"
        ],
        "confidence": 0.93,
        "date": null,
        "date_note": null,
        "evidence": "asks us to stop contacting them",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "stop_contact",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.88,
        "date": null,
        "date_note": null,
        "evidence": "asks for more time",
        "input": "Not paid yet - cash is tight this month. Can we get two more weeks?",
        "intent": "extension_request",
        "message": "M-905",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-15",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_earlier_reply"
      },
      {
       "attrs": {
        "action": "escalate",
        "extra": {
         "received": "2026-12-17",
         "release": "a manager confirms the customer may be contacted again",
         "scope": "account",
         "signal": "stop_contact",
         "source": "M-950"
        },
        "hold_until": null,
        "owner": "ar_manager",
        "reason": "customer asked us to stop contacting them; no further contact until a manager decides",
        "rule": "R3s",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      }
     ],
     "state": "ESCALATED",
     "states": {
      "INV-2041": "AWAITING_APPROVAL",
      "INV-2042": "ESCALATED",
      "INV-2043": "AWAITING_APPROVAL",
      "INV-2044": "ESCALATED",
      "INV-2045": "HELD",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "ESCALATED",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "HELD",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "handoff": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt c4cd3620\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "c4cd36209d87"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "c4cd36209d87",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT"
    },
    "interrupted": {
     "explain": [
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt c4cd3620\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "key": "c4cd36209d87"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "c4cd36209d87",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENDING"
    },
    "late_reply": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
    "resume": {
     "explain": [
      "Recovered: the original delivery (msg-0001) was found under the same attempt. Marked sent without sending again."
     ],
     "spans": [
      {
       "attrs": {
        "gateway_id": "msg-0001",
        "key": "c4cd36209d87"
       },
       "kind": "tool",
       "name": "send_recovered"
      }
     ],
     "state": "SENT"
    },
    "reviews": {
     "ar_manager": {
      "approve": {
       "explain": [
        "morgan (manager) decided 'approve'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "approve",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "APPROVED"
      },
      "reject": {
       "explain": [
        "morgan (manager) decided 'reject'."
       ],
       "spans": [
        {
         "attrs": {
          "approver": "morgan",
          "decision": "reject",
          "note": "",
          "role": "ar_manager"
         },
         "kind": "human",
         "name": "approval"
        }
       ],
       "state": "REJECTED"
      }
     }
    },
    "send": {
     "deliveries": [
      {
       "attempt": "c4cd36209d",
       "gateway_id": "msg-0001",
       "invoice": "INV-2048",
       "payload": "e1eec926a8"
      }
     ],
     "explain": [
      "Read the customer's reply as 'extension request' (confidence 0.88), evidence: asks for more time.",
      "Prepare for review (R11) \u00b7 draft \u00b7 stage 2 extension offer, 15 days overdue.",
      "Drafted an extension offer (stage 2).",
      "Reviewer passed the draft.",
      "Paused for a person: a manager must approve.",
      "morgan (manager) decided 'approve'.",
      "Reserved the account before handoff, so no other reminder can reach this customer until the outcome is known (attempt c4cd3620\u2026).",
      "Send gate: approved, unchanged, still owed, account reserved: sending.",
      "Attempt 1: the mail gateway accepted the message as msg-0001."
     ],
     "spans": [
      {
       "attrs": {
        "message": "M-905",
        "received": "2026-12-15"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.88,
        "date": null,
        "date_note": null,
        "evidence": "asks for more time",
        "input": "Not paid yet - cash is tight this month. Can we get two more weeks?",
        "intent": "extension_request",
        "message": "M-905",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-15",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "action": "draft",
        "extra": {
         "days_overdue": 15,
         "kind": "extension_offer"
        },
        "hold_until": null,
        "owner": null,
        "reason": "stage 2 extension_offer, 15 days overdue",
        "rule": "R11",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      },
      {
       "attrs": {
        "chars": 251,
        "kind": "extension_offer",
        "model": "scripted",
        "retry": false,
        "stage": 2,
        "subject": "Invoice INV-2048: new due date 2026-12-31"
       },
       "kind": "model",
       "name": "write_draft"
      },
      {
       "attrs": {
        "ok": true,
        "problems": []
       },
       "kind": "agent",
       "name": "review_draft"
      },
      {
       "attrs": {
        "draft_version": 1,
        "required_role": "ar_manager"
       },
       "kind": "human",
       "name": "await_approval"
      },
      {
       "attrs": {
        "approver": "morgan",
        "decision": "approve",
        "note": "",
        "role": "ar_manager"
       },
       "kind": "human",
       "name": "approval"
      },
      {
       "attrs": {
        "key": "c4cd36209d87"
       },
       "kind": "policy",
       "name": "reserve_account"
      },
      {
       "attrs": {
        "result": "approved, unchanged, still owed, account reserved: sending"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "attempt": 1,
        "gateway_id": "msg-0001",
        "key": "c4cd36209d87",
        "outcome": "accepted"
       },
       "kind": "tool",
       "name": "send"
      }
     ],
     "state": "SENT",
     "states": {
      "INV-2041": "AWAITING_APPROVAL",
      "INV-2042": "ESCALATED",
      "INV-2043": "AWAITING_APPROVAL",
      "INV-2044": "ESCALATED",
      "INV-2045": "HELD",
      "INV-2046": "HELD",
      "INV-2047": "ESCALATED",
      "INV-2048": "SENT",
      "INV-2049": "SKIPPED",
      "INV-2050": "SKIPPED",
      "INV-2051": "HELD",
      "INV-2052": "HELD",
      "INV-2053": "ESCALATED"
     },
     "violations": []
    },
    "withdraw_approved": {
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Approval invalidated: new customer message or recorded resolution after the draft. The item goes back through classification.",
      "Read the customer's reply as 'stop contact', also dispute (confidence 0.93), evidence: asks us to stop contacting them.",
      "Also read an earlier message from this customer: 'extension_request' (confidence 0.88).",
      "Stop-contact request (R3s) \u00b7 escalate \u00b7 customer asked us to stop contacting them; no further contact until a manager decides."
     ],
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "invalidate_approval"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [
         "dispute"
        ],
        "confidence": 0.93,
        "date": null,
        "date_note": null,
        "evidence": "asks us to stop contacting them",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "stop_contact",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.88,
        "date": null,
        "date_note": null,
        "evidence": "asks for more time",
        "input": "Not paid yet - cash is tight this month. Can we get two more weeks?",
        "intent": "extension_request",
        "message": "M-905",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-15",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_earlier_reply"
      },
      {
       "attrs": {
        "action": "escalate",
        "extra": {
         "received": "2026-12-17",
         "release": "a manager confirms the customer may be contacted again",
         "scope": "account",
         "signal": "stop_contact",
         "source": "M-950"
        },
        "hold_until": null,
        "owner": "ar_manager",
        "reason": "customer asked us to stop contacting them; no further contact until a manager decides",
        "rule": "R3s",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      }
     ],
     "state": "ESCALATED"
    },
    "withdraw_waiting": {
     "explain": [
      "Send gate: customer wrote, or a hold was resolved, since this was drafted.",
      "Draft withdrawn before review finished: new customer message or recorded resolution after the draft.",
      "Read the customer's reply as 'stop contact', also dispute (confidence 0.93), evidence: asks us to stop contacting them.",
      "Also read an earlier message from this customer: 'extension_request' (confidence 0.88).",
      "Stop-contact request (R3s) \u00b7 escalate \u00b7 customer asked us to stop contacting them; no further contact until a manager decides."
     ],
     "spans": [
      {
       "attrs": {
        "result": "customer wrote, or a hold was resolved, since this was drafted"
       },
       "kind": "policy",
       "name": "send_gate"
      },
      {
       "attrs": {
        "why": "new customer message or recorded resolution after the draft"
       },
       "kind": "policy",
       "name": "withdraw_draft"
      },
      {
       "attrs": {
        "message": "M-950",
        "received": "2026-12-17"
       },
       "kind": "tool",
       "name": "read_reply"
      },
      {
       "attrs": {
        "also": [
         "dispute"
        ],
        "confidence": 0.93,
        "date": null,
        "date_note": null,
        "evidence": "asks us to stop contacting them",
        "input": "We are disputing this invoice with our procurement team. Please stop sending reminders until it is resolved.",
        "intent": "stop_contact",
        "message": "M-950",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-17",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_reply"
      },
      {
       "attrs": {
        "also": [],
        "confidence": 0.88,
        "date": null,
        "date_note": null,
        "evidence": "asks for more time",
        "input": "Not paid yet - cash is tight this month. Can we get two more weeks?",
        "intent": "extension_request",
        "message": "M-905",
        "model": "scripted",
        "prompt": "v2",
        "received": "2026-12-15",
        "signal_dates": {}
       },
       "kind": "model",
       "name": "classify_earlier_reply"
      },
      {
       "attrs": {
        "action": "escalate",
        "extra": {
         "received": "2026-12-17",
         "release": "a manager confirms the customer may be contacted again",
         "scope": "account",
         "signal": "stop_contact",
         "source": "M-950"
        },
        "hold_until": null,
        "owner": "ar_manager",
        "reason": "customer asked us to stop contacting them; no further contact until a manager decides",
        "rule": "R3s",
        "stage": 2
       },
       "kind": "policy",
       "name": "policy_decision"
      }
     ],
     "state": "ESCALATED"
    }
   }
  }
 },
 "version": {
  "app": "1.1.0",
  "fixture_date": "2026-12-17",
  "invoices": 13,
  "policy": "2026-12-18.2"
 }
};
