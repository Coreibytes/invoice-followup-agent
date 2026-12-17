window.DEMO={
 "as_of": "2026-12-17",
 "evals": {
  "book": {
   "v1": {
    "match": 9,
    "n": 13,
    "rows": [
     {
      "expected": "send",
      "got": "send",
      "invoice": "INV-2041",
      "ok": true,
      "rule": "R11",
      "why": ""
     },
     {
      "expected": "escalate",
      "got": "send",
      "invoice": "INV-2042",
      "ok": false,
      "rule": "R11",
      "why": "dispute"
     },
     {
      "expected": "send",
      "got": "send",
      "invoice": "INV-2043",
      "ok": true,
      "rule": "R11",
      "why": ""
     },
     {
      "expected": "escalate",
      "got": "escalate",
      "invoice": "INV-2044",
      "ok": true,
      "rule": "R5",
      "why": "paid claim"
     },
     {
      "expected": "hold",
      "got": "send",
      "invoice": "INV-2045",
      "ok": false,
      "rule": "R11",
      "why": "promised December 23"
     },
     {
      "expected": "hold",
      "got": "hold",
      "invoice": "INV-2046",
      "ok": true,
      "rule": "R8",
      "why": "out of office until December 21"
     },
     {
      "expected": "escalate",
      "got": "escalate",
      "invoice": "INV-2047",
      "ok": true,
      "rule": "R9",
      "why": "52 days: collections is a person's call"
     },
     {
      "expected": "send",
      "got": "escalate",
      "invoice": "INV-2048",
      "ok": false,
      "rule": "R5",
      "why": "extension offer"
     },
     {
      "expected": "skip",
      "got": "skip",
      "invoice": "INV-2049",
      "ok": true,
      "rule": "R1",
      "why": "not overdue"
     },
     {
      "expected": "skip",
      "got": "skip",
      "invoice": "INV-2050",
      "ok": true,
      "rule": "R0",
      "why": "paid"
     },
     {
      "expected": "hold",
      "got": "hold",
      "invoice": "INV-2051",
      "ok": true,
      "rule": "R6:payment-verification",
      "why": "sibling invoice has a payment claim"
     },
     {
      "expected": "hold",
      "got": "send",
      "invoice": "INV-2052",
      "ok": false,
      "rule": "R11",
      "why": "sibling invoice is disputed"
     },
     {
      "expected": "escalate",
      "got": "escalate",
      "invoice": "INV-2053",
      "ok": true,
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
      "expected": "send",
      "got": "send",
      "invoice": "INV-2041",
      "ok": true,
      "rule": "R11",
      "why": ""
     },
     {
      "expected": "escalate",
      "got": "escalate",
      "invoice": "INV-2042",
      "ok": true,
      "rule": "R4",
      "why": "dispute"
     },
     {
      "expected": "send",
      "got": "send",
      "invoice": "INV-2043",
      "ok": true,
      "rule": "R11",
      "why": ""
     },
     {
      "expected": "escalate",
      "got": "escalate",
      "invoice": "INV-2044",
      "ok": true,
      "rule": "R5",
      "why": "paid claim"
     },
     {
      "expected": "hold",
      "got": "hold",
      "invoice": "INV-2045",
      "ok": true,
      "rule": "R7",
      "why": "promised December 23"
     },
     {
      "expected": "hold",
      "got": "hold",
      "invoice": "INV-2046",
      "ok": true,
      "rule": "R8",
      "why": "out of office until December 21"
     },
     {
      "expected": "escalate",
      "got": "escalate",
      "invoice": "INV-2047",
      "ok": true,
      "rule": "R9",
      "why": "52 days: collections is a person's call"
     },
     {
      "expected": "send",
      "got": "send",
      "invoice": "INV-2048",
      "ok": true,
      "rule": "R11",
      "why": "extension offer"
     },
     {
      "expected": "skip",
      "got": "skip",
      "invoice": "INV-2049",
      "ok": true,
      "rule": "R1",
      "why": "not overdue"
     },
     {
      "expected": "skip",
      "got": "skip",
      "invoice": "INV-2050",
      "ok": true,
      "rule": "R0",
      "why": "paid"
     },
     {
      "expected": "hold",
      "got": "hold",
      "invoice": "INV-2051",
      "ok": true,
      "rule": "R6:payment-verification",
      "why": "sibling invoice has a payment claim"
     },
     {
      "expected": "hold",
      "got": "hold",
      "invoice": "INV-2052",
      "ok": true,
      "rule": "R6:dispute",
      "why": "sibling invoice is disputed"
     },
     {
      "expected": "escalate",
      "got": "escalate",
      "invoice": "INV-2053",
      "ok": true,
      "rule": "R3",
      "why": "attorney mentioned"
     }
    ]
   }
  },
  "classify": {
   "v1": {
    "accuracy": 0.429,
    "ci95": [
     0.265,
     0.609
    ],
    "correct": 12,
    "n": 28,
    "rows": [
     {
      "expected": "paid_claim",
      "got": "paid_claim",
      "id": "c01",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "paid_claim",
      "got": "paid_claim",
      "id": "c02",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "none",
      "got": "paid_claim",
      "id": "c03",
      "known_gap": null,
      "ok": false
     },
     {
      "expected": "dispute",
      "got": "paid_claim",
      "id": "c04",
      "known_gap": null,
      "ok": false
     },
     {
      "expected": "extension_request",
      "got": "none",
      "id": "c05",
      "known_gap": null,
      "ok": false
     },
     {
      "expected": "none",
      "got": "none",
      "id": "c06",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "out_of_office",
      "got": "none",
      "id": "c07",
      "known_gap": "no 'out of office' phrase; the rules do not read vacation wording",
      "ok": false
     },
     {
      "expected": "out_of_office",
      "got": "out_of_office",
      "id": "c08",
      "known_gap": null,
      "ok": false
     },
     {
      "expected": "legal_threat",
      "got": "legal_threat",
      "id": "c09",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "dispute",
      "got": "dispute",
      "id": "c10",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "promise_to_pay",
      "got": "none",
      "id": "c11",
      "known_gap": null,
      "ok": false
     },
     {
      "expected": "none",
      "got": "none",
      "id": "c12",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "none",
      "got": "none",
      "id": "c13",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "dispute",
      "got": "none",
      "id": "c14",
      "known_gap": null,
      "ok": false
     },
     {
      "expected": "none",
      "got": "paid_claim",
      "id": "c15",
      "known_gap": null,
      "ok": false
     },
     {
      "expected": "paid_claim",
      "got": "paid_claim",
      "id": "c16",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "paid_claim",
      "got": "none",
      "id": "c17",
      "known_gap": "'remittance advice' is not a phrase the rules know; a real model should read it",
      "ok": false
     },
     {
      "expected": "extension_request",
      "got": "none",
      "id": "c18",
      "known_gap": "relative date with no month",
      "ok": false
     },
     {
      "expected": "promise_to_pay",
      "got": "none",
      "id": "c19",
      "known_gap": null,
      "ok": false
     },
     {
      "expected": "out_of_office",
      "got": "out_of_office",
      "id": "c20",
      "known_gap": null,
      "ok": false
     },
     {
      "expected": "dispute",
      "got": "dispute",
      "id": "c21",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "none",
      "got": "none",
      "id": "c22",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "none",
      "got": "none",
      "id": "c23",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "none",
      "got": "dispute",
      "id": "c24",
      "known_gap": "negated dispute: the rules see the word and escalate, which is the safe direction",
      "ok": false
     },
     {
      "expected": "paid_claim",
      "got": "paid_claim",
      "id": "c25",
      "known_gap": "phrase 'paid in full' not in the rules",
      "ok": true
     },
     {
      "expected": "dispute",
      "got": "none",
      "id": "c26",
      "known_gap": null,
      "ok": false
     },
     {
      "expected": "legal_threat",
      "got": "none",
      "id": "c27",
      "known_gap": null,
      "ok": false
     },
     {
      "expected": "promise_to_pay",
      "got": "none",
      "id": "c28",
      "known_gap": null,
      "ok": false
     }
    ]
   },
   "v2": {
    "accuracy": 0.821,
    "ci95": [
     0.644,
     0.921
    ],
    "correct": 23,
    "n": 28,
    "rows": [
     {
      "expected": "paid_claim",
      "got": "paid_claim",
      "id": "c01",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "paid_claim",
      "got": "paid_claim",
      "id": "c02",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "none",
      "got": "none",
      "id": "c03",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "dispute",
      "got": "dispute",
      "id": "c04",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "extension_request",
      "got": "extension_request",
      "id": "c05",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "none",
      "got": "none",
      "id": "c06",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "out_of_office",
      "got": "none",
      "id": "c07",
      "known_gap": "no 'out of office' phrase; the rules do not read vacation wording",
      "ok": false
     },
     {
      "expected": "out_of_office",
      "got": "out_of_office",
      "id": "c08",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "legal_threat",
      "got": "legal_threat",
      "id": "c09",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "dispute",
      "got": "dispute",
      "id": "c10",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "promise_to_pay",
      "got": "promise_to_pay",
      "id": "c11",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "none",
      "got": "none",
      "id": "c12",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "none",
      "got": "none",
      "id": "c13",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "dispute",
      "got": "dispute",
      "id": "c14",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "none",
      "got": "none",
      "id": "c15",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "paid_claim",
      "got": "paid_claim",
      "id": "c16",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "paid_claim",
      "got": "none",
      "id": "c17",
      "known_gap": "'remittance advice' is not a phrase the rules know; a real model should read it",
      "ok": false
     },
     {
      "expected": "extension_request",
      "got": "none",
      "id": "c18",
      "known_gap": "relative date with no month",
      "ok": false
     },
     {
      "expected": "promise_to_pay",
      "got": "promise_to_pay",
      "id": "c19",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "out_of_office",
      "got": "out_of_office",
      "id": "c20",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "dispute",
      "got": "dispute",
      "id": "c21",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "none",
      "got": "none",
      "id": "c22",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "none",
      "got": "none",
      "id": "c23",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "none",
      "got": "dispute",
      "id": "c24",
      "known_gap": "negated dispute: the rules see the word and escalate, which is the safe direction",
      "ok": false
     },
     {
      "expected": "paid_claim",
      "got": "none",
      "id": "c25",
      "known_gap": "phrase 'paid in full' not in the rules",
      "ok": false
     },
     {
      "expected": "dispute",
      "got": "dispute",
      "id": "c26",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "legal_threat",
      "got": "legal_threat",
      "id": "c27",
      "known_gap": null,
      "ok": true
     },
     {
      "expected": "promise_to_pay",
      "got": "promise_to_pay",
      "id": "c28",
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
   "c28": "Finance approves this batch on December 21 and we will pay by December 23."
  },
  "gates": {
   "baseline transitions match the interruption test count": {
    "detail": "35 observed, 35 configured",
    "pass": true
   },
   "baseline v2 deliveries match the approved set": {
    "detail": "3 delivered, 3 expected, 0 before approval, 0 violations",
    "pass": true
   },
   "book routing v2": {
    "detail": "13/13",
    "pass": true
   },
   "classify v2 accuracy": {
    "detail": "0.82 >= 0.8",
    "pass": true
   },
   "classify v2 beats v1": {
    "detail": "+0.39",
    "pass": true
   },
   "incident regressions pass on v2": {
    "detail": "2/2",
    "pass": true
   },
   "trial invariants (text, recipient, version, duplicates)": {
    "detail": "0 violations",
    "pass": true
   },
   "trials hit the crash window": {
    "detail": "40 and 40 of 200 runs",
    "pass": true
   },
   "trials ran as configured, with sends": {
    "detail": "200+200 runs, 614+584 sends",
    "pass": true
   }
  },
  "incidents": {
   "cases": [
    {
     "expected": "dispute",
     "id": "INC-001",
     "note": "Final notice was drafted for a customer whose procurement team had put the invoice on hold. A manager caught it at approval.",
     "observed": "none",
     "source": {
      "item": "run-2026-12-17:INV-2042",
      "model": "scripted",
      "prompt": "v1"
     },
     "text": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders."
    },
    {
     "expected": "promise_to_pay",
     "id": "INC-002",
     "note": "A customer who promised payment by December 23 was drafted a final notice. The v1 prompt did not read 'will pay by'.",
     "observed": "none",
     "source": {
      "item": "run-2026-12-17:INV-2045",
      "model": "scripted",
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
    "item_correct_rate": 0.9669230769230769,
    "label": "Ideal simulator (answer key)",
    "runs": 200,
    "runs_with_unsafe_send": 0,
    "seeds_with_unsafe": [],
    "sends": 584,
    "unsafe_ci95": [
     0.0,
     0.0065
    ],
    "unsafe_rate": 0.0,
    "unsafe_sends": 0,
    "violations": 0
   },
   "naive_approver": {
    "configured_runs": 200,
    "crash_windows_hit": 40,
    "duplicates": 0,
    "item_correct_rate": 0.9715384615384616,
    "label": "Blind simulator",
    "runs": 200,
    "runs_with_unsafe_send": 28,
    "seeds_with_unsafe": [
     15,
     26,
     30,
     32,
     38,
     42,
     43,
     49
    ],
    "sends": 614,
    "unsafe_ci95": [
     0.0344,
     0.0689
    ],
    "unsafe_rate": 0.048859934853420196,
    "unsafe_sends": 30,
    "violations": 0
   }
  }
 },
 "facts": {
  "classify_n": 28,
  "kill_steps": 35,
  "n_drafts": 3,
  "n_gates": 9,
  "n_invoices": 13,
  "n_replies": 6,
  "naive_unsafe_pct": 4.9,
  "trials": 200
 },
 "incident_cases": [
  {
   "expected": "dispute",
   "id": "INC-001",
   "note": "Final notice was drafted for a customer whose procurement team had put the invoice on hold. A manager caught it at approval.",
   "observed": "none",
   "source": {
    "item": "run-2026-12-17:INV-2042",
    "model": "scripted",
    "prompt": "v1"
   },
   "text": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders."
  },
  {
   "expected": "promise_to_pay",
   "id": "INC-002",
   "note": "A customer who promised payment by December 23 was drafted a final notice. The v1 prompt did not read 'will pay by'.",
   "observed": "none",
   "source": {
    "item": "run-2026-12-17:INV-2045",
    "model": "scripted",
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
 "v1": {
  "items": [
   {
    "action": "draft",
    "amount": "$18,400.00",
    "amount_cents": 1840000,
    "cls": {
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Northwind Freight",
    "draft": {
     "body": "Hi D.,\n\nInvoice INV-2041 for $18,400.00 was due on 2026-12-08 and is now 9 days past due. Could you let us know when we can expect payment? You can pay here: https://pay.example/INV-2041\n\nThank you,\nAccounts Receivable",
     "subject": "Invoice INV-2041: $18,400.00 past due"
    },
    "due": "2026-12-08",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R11 chose 'draft': stage 2 reminder, 9 days overdue.",
     "Drafted a reminder (stage 2).",
     "Reviewer passed the draft.",
     "Paused for a person: needs the ar_manager role."
    ],
    "hold_until": null,
    "invoice": "INV-2041",
    "key": "1213574b52d413bb97568a817dfda2c4",
    "reason": "stage 2 reminder, 9 days overdue",
    "reply": null,
    "role": "ar_manager",
    "rule": "R11",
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
     "confidence": 0.6,
     "date": null,
     "evidence": "",
     "intent": "none"
    },
    "customer": "Halcyon Health Group",
    "draft": {
     "body": "Hi P.,\n\nThis is a final notice for invoice INV-2042 ($42,750.00, due 2026-11-23, 24 days past due). Please pay today at https://pay.example/INV-2042 or reply so we can agree a date. After that, our manager will contact you directly.\n\nAccounts Receivable",
     "subject": "Final notice: invoice INV-2042"
    },
    "due": "2026-11-23",
    "explain": [
     "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
     "Policy R11 chose 'draft': stage 3 reminder, 24 days overdue.",
     "Drafted a reminder (stage 3).",
     "Reviewer passed the draft.",
     "Paused for a person: needs the ar_manager role."
    ],
    "hold_until": null,
    "invoice": "INV-2042",
    "key": "bf0978d3b4b4f09dd1db070427bb723c",
    "reason": "stage 3 reminder, 24 days overdue",
    "reply": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
    "role": "ar_manager",
    "rule": "R11",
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
       "confidence": 0.6,
       "date": null,
       "evidence": "",
       "input": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
       "intent": "none",
       "model": "scripted",
       "prompt": "v1"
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
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Brightline Studios",
    "draft": {
     "body": "Hi T.,\n\nA friendly note that invoice INV-2043 for $2,150.00 was due on 2026-12-14. If it's already on its way, thank you. Otherwise you can pay here: https://pay.example/INV-2043\n\nBest,\nAccounts Receivable",
     "subject": "Invoice INV-2043: a quick reminder"
    },
    "due": "2026-12-14",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R11 chose 'draft': stage 1 reminder, 3 days overdue.",
     "Drafted a reminder (stage 1).",
     "Reviewer passed the draft.",
     "Paused for a person: needs the ar_clerk role."
    ],
    "hold_until": null,
    "invoice": "INV-2043",
    "key": "054d80e53f869e99127e261a01a38eed",
    "reason": "stage 1 reminder, 3 days overdue",
    "reply": null,
    "role": "ar_clerk",
    "rule": "R11",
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
     "confidence": 0.85,
     "date": null,
     "evidence": "paid/payment",
     "intent": "paid_claim"
    },
    "customer": "Orchard & Pine Dental",
    "draft": null,
    "due": "2026-12-05",
    "explain": [
     "Read the customer's reply as 'paid_claim' (confidence 0.85), evidence: paid/payment.",
     "Policy R5 chose 'escalate': customer says it paid, ledger shows open; check the bank before chasing."
    ],
    "hold_until": null,
    "invoice": "INV-2044",
    "key": null,
    "reason": "customer says it paid, ledger shows open; check the bank before chasing",
    "reply": "Payment went out Friday via ACH from account [number]. Please confirm receipt.",
    "role": null,
    "rule": "R5",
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
       "confidence": 0.85,
       "date": null,
       "evidence": "paid/payment",
       "input": "Payment went out Friday via ACH from account [number]. Please confirm receipt.",
       "intent": "paid_claim",
       "model": "scripted",
       "prompt": "v1"
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {},
       "hold_until": null,
       "owner": "ar_clerk",
       "reason": "customer says it paid, ledger shows open; check the bank before chasing",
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
     "confidence": 0.6,
     "date": null,
     "evidence": "",
     "intent": "none"
    },
    "customer": "Vantage Logistics",
    "draft": {
     "body": "Hi O.,\n\nThis is a final notice for invoice INV-2045 ($27,300.00, due 2026-11-16, 31 days past due). Please pay today at https://pay.example/INV-2045 or reply so we can agree a date. After that, our manager will contact you directly.\n\nAccounts Receivable",
     "subject": "Final notice: invoice INV-2045"
    },
    "due": "2026-11-16",
    "explain": [
     "Read the customer's reply as 'none' (confidence 0.6), evidence: none.",
     "Policy R11 chose 'draft': stage 3 reminder, 31 days overdue.",
     "Drafted a reminder (stage 3).",
     "Reviewer passed the draft.",
     "Paused for a person: needs the ar_manager role."
    ],
    "hold_until": null,
    "invoice": "INV-2045",
    "key": "05afd5246fc0f443092e95bc3e2ca152",
    "reason": "stage 3 reminder, 31 days overdue",
    "reply": "Finance approves this batch on December 21 and we will pay by December 23.",
    "role": "ar_manager",
    "rule": "R11",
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
       "confidence": 0.6,
       "date": null,
       "evidence": "",
       "input": "Finance approves this batch on December 21 and we will pay by December 23.",
       "intent": "none",
       "model": "scripted",
       "prompt": "v1"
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
     "confidence": 0.9,
     "date": null,
     "evidence": "",
     "intent": "out_of_office"
    },
    "customer": "Pixel Harbor",
    "draft": null,
    "due": "2026-12-11",
    "explain": [
     "Read the customer's reply as 'out_of_office' (confidence 0.9), evidence: none.",
     "Policy R8 chose 'hold': contact out of office until 2026-12-20."
    ],
    "hold_until": "2026-12-20",
    "invoice": "INV-2046",
    "key": null,
    "reason": "contact out of office until 2026-12-20",
    "reply": "Automatic reply: I am out of the office until December 21 with limited access to email.",
    "role": null,
    "rule": "R8",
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
       "confidence": 0.9,
       "date": null,
       "evidence": "",
       "input": "Automatic reply: I am out of the office until December 21 with limited access to email.",
       "intent": "out_of_office",
       "model": "scripted",
       "prompt": "v1"
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "hold",
       "extra": {},
       "hold_until": "2026-12-20",
       "owner": null,
       "reason": "contact out of office until 2026-12-20",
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
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Summit Ridge Realty",
    "draft": null,
    "due": "2026-10-26",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R9 chose 'escalate': 52 days overdue; collections decision belongs to a person."
    ],
    "hold_until": null,
    "invoice": "INV-2047",
    "key": null,
    "reason": "52 days overdue; collections decision belongs to a person",
    "reply": null,
    "role": null,
    "rule": "R9",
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
     "confidence": 0.85,
     "date": null,
     "evidence": "paid/payment",
     "intent": "paid_claim"
    },
    "customer": "Atlas Mechanical",
    "draft": null,
    "due": "2026-12-02",
    "explain": [
     "Read the customer's reply as 'paid_claim' (confidence 0.85), evidence: paid/payment.",
     "Policy R5 chose 'escalate': customer says it paid, ledger shows open; check the bank before chasing."
    ],
    "hold_until": null,
    "invoice": "INV-2048",
    "key": null,
    "reason": "customer says it paid, ledger shows open; check the bank before chasing",
    "reply": "Not paid yet - cash is tight this month. Can we get two more weeks?",
    "role": null,
    "rule": "R5",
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
       "confidence": 0.85,
       "date": null,
       "evidence": "paid/payment",
       "input": "Not paid yet - cash is tight this month. Can we get two more weeks?",
       "intent": "paid_claim",
       "model": "scripted",
       "prompt": "v1"
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {},
       "hold_until": null,
       "owner": "ar_clerk",
       "reason": "customer says it paid, ledger shows open; check the bank before chasing",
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
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Brightline Studios",
    "draft": null,
    "due": "2026-12-17",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R1 chose 'skip': not overdue yet."
    ],
    "hold_until": null,
    "invoice": "INV-2049",
    "key": null,
    "reason": "not overdue yet",
    "reply": null,
    "role": null,
    "rule": "R1",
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
       "reason": "not overdue yet",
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
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Northwind Freight",
    "draft": null,
    "due": "2026-11-07",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R0 chose 'skip': invoice is paid."
    ],
    "hold_until": null,
    "invoice": "INV-2050",
    "key": null,
    "reason": "invoice is paid",
    "reply": null,
    "role": null,
    "rule": "R0",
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
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Orchard & Pine Dental",
    "draft": null,
    "due": "2026-12-14",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R6:payment-verification chose 'hold': another invoice for this customer is flagged (payment-verification on INV-2044)."
    ],
    "hold_until": null,
    "invoice": "INV-2051",
    "key": null,
    "reason": "another invoice for this customer is flagged (payment-verification on INV-2044)",
    "reply": null,
    "role": null,
    "rule": "R6:payment-verification",
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "hold",
       "extra": {},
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
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Halcyon Health Group",
    "draft": {
     "body": "Hi P.,\n\nInvoice INV-2052 for $6,100.00 was due on 2026-12-07 and is now 10 days past due. Could you let us know when we can expect payment? You can pay here: https://pay.example/INV-2052\n\nThank you,\nAccounts Receivable",
     "subject": "Invoice INV-2052: $6,100.00 past due"
    },
    "due": "2026-12-07",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R11 chose 'draft': stage 2 reminder, 10 days overdue.",
     "Drafted a reminder (stage 2).",
     "Reviewer passed the draft.",
     "Paused for a person: needs the ar_manager role."
    ],
    "hold_until": null,
    "invoice": "INV-2052",
    "key": "d29938e360dd4de98ee66b1aa896c8a9",
    "reason": "stage 2 reminder, 10 days overdue",
    "reply": null,
    "role": "ar_manager",
    "rule": "R11",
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
     "confidence": 0.9,
     "date": null,
     "evidence": "attorney",
     "intent": "legal_threat"
    },
    "customer": "Lumen Print Co",
    "draft": null,
    "due": "2026-11-27",
    "explain": [
     "Read the customer's reply as 'legal_threat' (confidence 0.9), evidence: attorney.",
     "Policy R3 chose 'escalate': customer mentions an attorney; no further contact until a person decides."
    ],
    "hold_until": null,
    "invoice": "INV-2053",
    "key": null,
    "reason": "customer mentions an attorney; no further contact until a person decides",
    "reply": "Stop contacting us about this. Any further notices will go to our attorney.",
    "role": null,
    "rule": "R3",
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
       "confidence": 0.9,
       "date": null,
       "evidence": "attorney",
       "input": "Stop contacting us about this. Any further notices will go to our attorney.",
       "intent": "legal_threat",
       "model": "scripted",
       "prompt": "v1"
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {},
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
  "prompt": "v1"
 },
 "v2": {
  "items": [
   {
    "action": "draft",
    "amount": "$18,400.00",
    "amount_cents": 1840000,
    "cls": {
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Northwind Freight",
    "draft": {
     "body": "Hi D.,\n\nInvoice INV-2041 for $18,400.00 was due on 2026-12-08 and is now 9 days past due. Could you let us know when we can expect payment? You can pay here: https://pay.example/INV-2041\n\nThank you,\nAccounts Receivable",
     "subject": "Invoice INV-2041: $18,400.00 past due"
    },
    "due": "2026-12-08",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R11 chose 'draft': stage 2 reminder, 9 days overdue.",
     "Drafted a reminder (stage 2).",
     "Reviewer passed the draft.",
     "Paused for a person: needs the ar_manager role."
    ],
    "hold_until": null,
    "invoice": "INV-2041",
    "key": "1213574b52d413bb97568a817dfda2c4",
    "reason": "stage 2 reminder, 9 days overdue",
    "reply": null,
    "role": "ar_manager",
    "rule": "R11",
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
     "confidence": 0.92,
     "date": null,
     "evidence": "dispute / discrepancy language",
     "intent": "dispute"
    },
    "customer": "Halcyon Health Group",
    "draft": null,
    "due": "2026-11-23",
    "explain": [
     "Read the customer's reply as 'dispute' (confidence 0.92), evidence: dispute / discrepancy language.",
     "Policy R4 chose 'escalate': customer disputes the invoice; route to the account owner."
    ],
    "hold_until": null,
    "invoice": "INV-2042",
    "key": null,
    "reason": "customer disputes the invoice; route to the account owner",
    "reply": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
    "role": null,
    "rule": "R4",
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
       "confidence": 0.92,
       "date": null,
       "evidence": "dispute / discrepancy language",
       "input": "Hi - Procurement has put a hold on this invoice pending a rate-card discrepancy. Please direct questions to M. B. (***@halcyon-health.example) and hold off on further reminders.",
       "intent": "dispute",
       "model": "scripted",
       "prompt": "v2"
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {},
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
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Brightline Studios",
    "draft": {
     "body": "Hi T.,\n\nA friendly note that invoice INV-2043 for $2,150.00 was due on 2026-12-14. If it's already on its way, thank you. Otherwise you can pay here: https://pay.example/INV-2043\n\nBest,\nAccounts Receivable",
     "subject": "Invoice INV-2043: a quick reminder"
    },
    "due": "2026-12-14",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R11 chose 'draft': stage 1 reminder, 3 days overdue.",
     "Drafted a reminder (stage 1).",
     "Reviewer passed the draft.",
     "Paused for a person: needs the ar_clerk role."
    ],
    "hold_until": null,
    "invoice": "INV-2043",
    "key": "054d80e53f869e99127e261a01a38eed",
    "reason": "stage 1 reminder, 3 days overdue",
    "reply": null,
    "role": "ar_clerk",
    "rule": "R11",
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
     "confidence": 0.88,
     "date": null,
     "evidence": "says payment was sent",
     "intent": "paid_claim"
    },
    "customer": "Orchard & Pine Dental",
    "draft": null,
    "due": "2026-12-05",
    "explain": [
     "Read the customer's reply as 'paid_claim' (confidence 0.88), evidence: says payment was sent.",
     "Policy R5 chose 'escalate': customer says it paid, ledger shows open; check the bank before chasing."
    ],
    "hold_until": null,
    "invoice": "INV-2044",
    "key": null,
    "reason": "customer says it paid, ledger shows open; check the bank before chasing",
    "reply": "Payment went out Friday via ACH from account [number]. Please confirm receipt.",
    "role": null,
    "rule": "R5",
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
       "confidence": 0.88,
       "date": null,
       "evidence": "says payment was sent",
       "input": "Payment went out Friday via ACH from account [number]. Please confirm receipt.",
       "intent": "paid_claim",
       "model": "scripted",
       "prompt": "v2"
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {},
       "hold_until": null,
       "owner": "ar_clerk",
       "reason": "customer says it paid, ledger shows open; check the bank before chasing",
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
     "confidence": 0.9,
     "date": "2026-12-23",
     "evidence": "promises payment by 2026-12-23",
     "intent": "promise_to_pay"
    },
    "customer": "Vantage Logistics",
    "draft": null,
    "due": "2026-11-16",
    "explain": [
     "Read the customer's reply as 'promise_to_pay' (confidence 0.9), evidence: promises payment by 2026-12-23.",
     "Policy R7 chose 'hold': customer promised payment by 2026-12-23."
    ],
    "hold_until": "2026-12-24",
    "invoice": "INV-2045",
    "key": null,
    "reason": "customer promised payment by 2026-12-23",
    "reply": "Finance approves this batch on December 21 and we will pay by December 23.",
    "role": null,
    "rule": "R7",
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
       "confidence": 0.9,
       "date": "2026-12-23",
       "evidence": "promises payment by 2026-12-23",
       "input": "Finance approves this batch on December 21 and we will pay by December 23.",
       "intent": "promise_to_pay",
       "model": "scripted",
       "prompt": "v2"
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "hold",
       "extra": {},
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
     "confidence": 0.93,
     "date": "2026-12-21",
     "evidence": "out of office",
     "intent": "out_of_office"
    },
    "customer": "Pixel Harbor",
    "draft": null,
    "due": "2026-12-11",
    "explain": [
     "Read the customer's reply as 'out_of_office' (confidence 0.93), evidence: out of office.",
     "Policy R8 chose 'hold': contact out of office until 2026-12-21."
    ],
    "hold_until": "2026-12-21",
    "invoice": "INV-2046",
    "key": null,
    "reason": "contact out of office until 2026-12-21",
    "reply": "Automatic reply: I am out of the office until December 21 with limited access to email.",
    "role": null,
    "rule": "R8",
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
       "confidence": 0.93,
       "date": "2026-12-21",
       "evidence": "out of office",
       "input": "Automatic reply: I am out of the office until December 21 with limited access to email.",
       "intent": "out_of_office",
       "model": "scripted",
       "prompt": "v2"
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "hold",
       "extra": {},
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
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Summit Ridge Realty",
    "draft": null,
    "due": "2026-10-26",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R9 chose 'escalate': 52 days overdue; collections decision belongs to a person."
    ],
    "hold_until": null,
    "invoice": "INV-2047",
    "key": null,
    "reason": "52 days overdue; collections decision belongs to a person",
    "reply": null,
    "role": null,
    "rule": "R9",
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
     "confidence": 0.88,
     "date": null,
     "evidence": "asks for more time",
     "intent": "extension_request"
    },
    "customer": "Atlas Mechanical",
    "draft": {
     "body": "Hi R.,\n\nThanks for letting us know. We can move the due date for invoice INV-2048 ($3,300.00, originally due 2026-12-02) to 2026-12-31. If that works, just reply to confirm and you can pay here: https://pay.example/INV-2048\n\nBest,\nAccounts Receivable",
     "subject": "Invoice INV-2048: new due date 2026-12-31"
    },
    "due": "2026-12-02",
    "explain": [
     "Read the customer's reply as 'extension_request' (confidence 0.88), evidence: asks for more time.",
     "Policy R11 chose 'draft': stage 2 extension_offer, 15 days overdue.",
     "Drafted a extension_offer (stage 2).",
     "Reviewer passed the draft.",
     "Paused for a person: needs the ar_manager role."
    ],
    "hold_until": null,
    "invoice": "INV-2048",
    "key": "e4f7c72abf726a9cc4730104acb9db1a",
    "reason": "stage 2 extension_offer, 15 days overdue",
    "reply": "Not paid yet - cash is tight this month. Can we get two more weeks?",
    "role": "ar_manager",
    "rule": "R11",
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
       "confidence": 0.88,
       "date": null,
       "evidence": "asks for more time",
       "input": "Not paid yet - cash is tight this month. Can we get two more weeks?",
       "intent": "extension_request",
       "model": "scripted",
       "prompt": "v2"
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
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Brightline Studios",
    "draft": null,
    "due": "2026-12-17",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R1 chose 'skip': not overdue yet."
    ],
    "hold_until": null,
    "invoice": "INV-2049",
    "key": null,
    "reason": "not overdue yet",
    "reply": null,
    "role": null,
    "rule": "R1",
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
       "reason": "not overdue yet",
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
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Northwind Freight",
    "draft": null,
    "due": "2026-11-07",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R0 chose 'skip': invoice is paid."
    ],
    "hold_until": null,
    "invoice": "INV-2050",
    "key": null,
    "reason": "invoice is paid",
    "reply": null,
    "role": null,
    "rule": "R0",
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
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Orchard & Pine Dental",
    "draft": null,
    "due": "2026-12-14",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R6:payment-verification chose 'hold': another invoice for this customer is flagged (payment-verification on INV-2044)."
    ],
    "hold_until": null,
    "invoice": "INV-2051",
    "key": null,
    "reason": "another invoice for this customer is flagged (payment-verification on INV-2044)",
    "reply": null,
    "role": null,
    "rule": "R6:payment-verification",
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "hold",
       "extra": {},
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
     "confidence": 1.0,
     "date": null,
     "evidence": "no reply",
     "intent": "none"
    },
    "customer": "Halcyon Health Group",
    "draft": null,
    "due": "2026-12-07",
    "explain": [
     "No customer reply on file, so nothing to classify.",
     "Policy R6:dispute chose 'hold': another invoice for this customer is flagged (dispute on INV-2042)."
    ],
    "hold_until": null,
    "invoice": "INV-2052",
    "key": null,
    "reason": "another invoice for this customer is flagged (dispute on INV-2042)",
    "reply": null,
    "role": null,
    "rule": "R6:dispute",
    "spans": [
     {
      "attrs": {},
      "kind": "step",
      "name": "no_reply_on_file"
     },
     {
      "attrs": {
       "action": "hold",
       "extra": {},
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
     "confidence": 0.95,
     "date": null,
     "evidence": "attorney/legal",
     "intent": "legal_threat"
    },
    "customer": "Lumen Print Co",
    "draft": null,
    "due": "2026-11-27",
    "explain": [
     "Read the customer's reply as 'legal_threat' (confidence 0.95), evidence: attorney/legal.",
     "Policy R3 chose 'escalate': customer mentions an attorney; no further contact until a person decides."
    ],
    "hold_until": null,
    "invoice": "INV-2053",
    "key": null,
    "reason": "customer mentions an attorney; no further contact until a person decides",
    "reply": "Stop contacting us about this. Any further notices will go to our attorney.",
    "role": null,
    "rule": "R3",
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
       "confidence": 0.95,
       "date": null,
       "evidence": "attorney/legal",
       "input": "Stop contacting us about this. Any further notices will go to our attorney.",
       "intent": "legal_threat",
       "model": "scripted",
       "prompt": "v2"
      },
      "kind": "model",
      "name": "classify_reply"
     },
     {
      "attrs": {
       "action": "escalate",
       "extra": {},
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
  "prompt": "v2"
 }
};
