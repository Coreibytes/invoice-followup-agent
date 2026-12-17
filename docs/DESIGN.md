# Design notes

## The problem
Chasing unpaid invoices is repetitive, but each email touches a customer relationship and a customer's money. An agent that is right 95% of the time and sends on its own is not acceptable. One that drafts, shows its reasoning, waits for a person, and cannot double-send is.

## Who decides what
| Decision | Decided by | Why |
|---|---|---|
| What a reply means | Model (prompt v2) | Language. Confidence under 0.80 goes to a person. |
| Wording of a reminder | Model, then a code reviewer | The reviewer checks invoice id, amount, due date, tone, other customers' names, account numbers. One retry with feedback, then a person. |
| Chase, hold, escalate, skip; stage; cooldown; approval role | Code (`policy.py`) | Rules a finance lead can read. Each outcome carries a rule id. |
| Amounts, dates, recipients | Code, from the ledger | Never from model output. |
| Disputes, legal mentions, collections, money terms | A person | Judgement and relationships. |

## Run lifecycle
Each invoice is an item in a state machine: `NEW → CLASSIFIED → NEEDS_DRAFT → AWAITING_APPROVAL → APPROVED → SENDING → SENT`, with terminal exits `SKIPPED`, `HELD`, `ESCALATED`, `REJECTED`, `FAILED`. Every transition is committed (with a hash-chained audit event) before the next step. All replies are read first, because a dispute on one invoice holds the customer's other invoices.

## Why it does not double-send
1. The idempotency key is `invoice + stage + kind`, so a reminder that was delivered cannot be delivered again in any later run.
2. The outbox row is written in the same transaction that moves the item to `SENDING`.
3. Before sending, and after any gateway error (including timeouts that happen after delivery), the engine looks the key up at the gateway.
4. A crash between delivery and bookkeeping leaves the item in `SENDING`; the next worker finds the key and marks it sent.
5. Leases stop two workers holding one item. A killed worker keeps its lease until it expires; writes are fenced, so a worker that lost its lease cannot overwrite the new owner.
6. If an earlier attempt left a pending outbox row, it is overwritten with the draft approved now, and the send is checked against that draft's version before it goes out.

## The send gate
Approval is necessary, not sufficient. At send time the engine re-checks: an approval exists for this exact draft version from a role that may approve it; the invoice is still open; the customer has not written since; policy still says "draft" given the customer's other invoices; this reminder was not already sent.

## Approval rules
Everything needs a person. A manager is required for amounts of $10,000 or more, stage 3 and later, extension offers, and enterprise accounts from stage 2. Approvals bind to a draft version, an edit creates a new version, and the person who edited a draft cannot approve it.

## Tracing and evals
Every decision is a span, masked when written. `explain()` turns spans into plain sentences; `to_eval_case()` turns a trace of a wrong outcome into a regression case. Evals separate properties that must hold in every run (no duplicate send, no send without a valid approval, amount matches the ledger) from quality measured on an interval (reply classification, routing of the book). Known misses of the v2 prompt are left in the report.

## One real finding
The labelled replies showed v2 holding a customer until the day after an approval date instead of the day after their promised payment date ("approves on December 21, will pay by December 23"). The date parser now prefers the date after the payment cue. Case c28 guards it.

## Failure modes not covered
- Held items are re-evaluated by the next run (a daily run); nothing wakes them at `hold_until` on its own.
- An earlier dispute or legal threat keeps escalating the customer's invoices until a person handles it; there is no "cleared" flag yet.
- If a mail provider offers no idempotency key and two workers race between the lookup and the send, both could deliver. Leases make that window small, not zero; the key at the provider closes it.
- Non-USD invoices go to a person; thresholds are in dollars.
- The cooldown is read from the outbox, so it survives restarts, but only covers mail this system sent (`Ledger.recent_outbound` seeds older history).
- A real model will fail in ways the scripted one cannot; the interface, confidence threshold, reviewer and gates are built for that, but I have not measured a live model.
- One SQLite file is fine for a team's AR book, not for many tenants.
- Authentication is bearer tokens mapped to roles; a real deployment would use the company's identity provider.

## What I would do next
Shadow mode for two weeks (agent drafts, team sends by hand, compare), a live-model run of the 28 labelled replies and the 200-trial suite, connectors to the actual ledger and mailbox, and a weekly review where each rejected draft becomes a case.
