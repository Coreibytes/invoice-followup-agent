# Decision and delivery design

## Who decides

| Decision | Owner | Evidence |
|---|---|---|
| Interpret the reply and propose wording | Scripted classifier and drafter | Masked reply, message ID, detected signals and dates |
| Determine eligibility, hold, owner, terms and required approval | Python policy | Ledger balance, account history, stage and business date |
| Clear an exception or authorize a particular draft | Finance reviewer | Source message revision, note, draft version and reviewer role |
| Confirm provider acceptance after an interruption | Worker or manager | Reserved attempt, original payload and matching provider receipt |

## A dispute can affect two invoices

The worker reads correspondence before routing invoices. A dispute, payment claim, legal issue, stop request or wrong-recipient notice can pause the rest of the account. A missing reply or a later acknowledgement cannot clear a recorded contact block. Payment promises and absences have separate dates. An uncertain commitment goes to a reviewer.

A manager retrieves `resolution_revision` from `GET /items/{id}` and submits it as `revision` with the message ID and a reason to `POST /customers/{id}/resolve`. A stale snapshot requires a fresh review. The database retains reviewed revisions and the audit log records the decision. Replaying the same request leaves subsequent approvals intact. After a resolution the worker reassesses the affected items before any new approval.

## Approval covers one version

At $10,000 or more, from stage 3, for extensions and from stage 2 for enterprise accounts, a manager must approve. Policy supplies financial terms. The template permits a limited courtesy line or office-closure notice. An edit creates a new version and the editor cannot approve it.

Before handoff, the worker checks the current balance, recipient, correspondence, permissions and effective dates. A payment can cancel a reminder or require a new draft. An expired extension requires review. An earlier offer prevents the worker from repeatedly offering fresh terms without a recorded outcome.

## When the worker cannot tell whether a message went out

1. The worker stores the outbox row and the transition to `SENDING` in one SQLite transaction. A unique index permits one pending or uncertain attempt per customer. A lease limits which worker can update the item.
2. The attempt key combines invoice, stage, message kind and a digest of recipient, subject and body. The worker persists the handoff marker before calling the provider. Only a definitive pre-acceptance failure allows an automatic retry after another eligibility check.
3. If the provider times out or the worker dies, recovery looks up the original key. A matching receipt records acceptance and starts the cooldown at the provider's timestamp. A subsequent partial payment cannot release an uncertain attempt.
4. Missing or conflicting evidence keeps the account reserved. A manager must document a manual decision. Confirming acceptance requires the same receipt checks as automatic recovery. Confirming nonacceptance requires evidence and a fresh approval. The demo trusts the manager's explanation when the provider has no visible receipt. A real integration should require an authoritative negative response.

An acceptance proves only that the simulated provider accepted the message. Customer delivery and read status remain unknown. The in-memory simulator supports fault injection. The subprocess test uses separate persistent SQLite files for the workflow and provider.

## What the page checks

The static replay combines Python-recorded review and delivery events. It processes new disputes before handing off approved drafts. It keeps receipt numbers distinct within a run. The browser checks the build, policy, fixture, gate results and invoice balances in integer cents before exposing the controls. The [comparison suite](../tests/replay/batch_matrix.cjs) uses a fresh Python run for each supported batch scenario.

The [generated report](../evals/report.md) is the source for current scores. It distinguishes authored examples, historical incidents and seeded fault runs. A run loses credit for the wrong outcome, role, message type, owner, date or amount. The reconciliation check compares provider acceptances with the outbox and final item. The same ledger is reused across seeds. The rates describe this simulation only.

## Boundaries for a real deployment

- Integrate versioned ledger balances, pending credits, payments and other outbound activity. Define the scope of account holds and how finance clears them.
- Verify provider retention, key uniqueness and lookup semantics under timeouts, concurrent workers and delayed receipts. Test provider-side cancellation and replay limits.
- Keep the example API local. Replace sample tokens with managed identities, separate tenants and legal entities, and define retention and audit access.
- Evaluate live model versions on unseen, independently labeled replies. Track missed exceptions, unnecessary holds, cost and latency. Run with sending disabled until finance signs off on the observed results.
