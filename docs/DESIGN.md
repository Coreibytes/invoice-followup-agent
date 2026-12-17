# Decision and delivery design

## Three decisions, three owners

| Decision | Owner | Evidence |
|---|---|---|
| Interpret a customer reply and propose wording | Scripted classifier and drafter in the demo | Masked reply, label, rule version, proposed text |
| Check balances, recipients, status, holds, timing and approval requirements | Python policy and send checks | Invoice record, related correspondence, decision code and draft version |
| Resolve disputes, verify payment claims and decide whether to release a draft | AR reviewer | Queue, customer replies and approval record |

The demo uses one synthetic account book. Its example policy pauses a second invoice when a dispute, legal issue or payment claim is open on the account. The finance team would set this scope before rollout.

## What can change after approval

1. The worker reads replies across the account before routing the invoices. It records the message snapshot and the relevant billing and recipient details.
2. Approval applies to one draft version. Editing creates a new version. The editor cannot approve their own revision. Manager approval applies at $10,000 and above, from stage 3, for extensions and from stage 2 for enterprise accounts.
3. Before queueing and before each new handoff, the worker checks the current record, role, policy and correspondence. An altered balance or recipient requires fresh review. A paid invoice stops. New correspondence on another invoice pauses the reminder for review.
4. If a previous handoff already has a provider receipt, record it. A later payment cannot undo a delivery that already happened. If a real provider could not establish whether delivery occurred, the safe next step would be reconciliation before any retry.

## What the tests prove

The engine commits an outbox record and the move to SENDING in one local transaction. The reminder key uses invoice, stage and kind. Worker leases expire, and writes use the lease owner. The sample path has 35 observed transitions. Each transition test checks that the configured interruption actually occurred and the recovered state matches the approved set.

The fault-injection simulations reuse the same in-memory gateway when replacing the engine. A separate process test uses two persistent SQLite files and terminates a child after the simulated provider commits. A new worker looks up the original receipt. The provider is a simulator. A real provider would need stable keys, lookup and a documented retention window. Lookup alone does not prevent concurrent duplicates.

## Evaluation and review

The 28 examples measure two scripted classifiers. The two incident cases come from traces of earlier mistakes. In one additional case a customer approved an invoice on December 21 and promised payment on December 23. The parser now uses the date near the payment language. The next review should prioritize missed payment claims on unseen messages.

The deterministic release check compares approved deliveries with expected recipients and outcomes. Fault-injection runs separately compare blind approval with an ideal simulator that knows the labels. Intervals describe this synthetic distribution. The ideal result is an upper bound on the review strategy, never a measured reviewer success rate.

## Before a customer pilot

- Reconcile invoice balances, posted credits and pending payments against an authoritative ledger with version checks. Use a provider that can resolve ambiguous sends. Make sure ordinary AR actions outside the agent are visible to its cooldown rule.
- Let finance clear resolved disputes with an owner, reason, timestamp and review date. A held item currently requires another run. The fixture uses a fixed business date and USD thresholds.
- Keep the sample API local. Replace example tokens with managed identity, scope records and delivery keys by tenant and entity, and test revocation, retention and recovery before using real data.
- Benchmark actual model versions on unseen, independently labeled replies. Track missed payment and dispute claims, repeated-run disagreement, response times and cost. The current confidence values are scripted. Text checks cover standard USD amounts, invoice identifiers, ISO dates and example links. They cannot verify every free-form claim.
- Start in shadow mode with no sending. Have the team grade drafts without seeing the key, measure correction rates and block expansion on any stale balance, duplicate or unauthorized handoff.
