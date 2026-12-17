# Invoice follow-up agent

A customer asks us to stop reminders on a disputed **$42,750** invoice. Another **$6,100** is overdue on the same account. Should the second reminder go out?

[Open the interactive replay](https://coreibytes.github.io/invoice-followup-agent/) · [Inspect the decision](https://coreibytes.github.io/invoice-followup-agent/#why) · [Design notes](docs/DESIGN.md) · [Evaluation results](evals/report.md)

The baseline queues both reminders for review. The revised classifier recognizes the dispute. Policy routes the first invoice to the account owner and holds the second. The account-wide hold is a policy choice for this example. A different finance team could choose a narrower rule.

This is an independent portfolio project by Habib Ferdous. Nine synthetic customers, 13 invoices, six replies. No customer data, live accounting connection or outgoing email. The website replays saved results from Python. It never runs the worker in the browser.

## Where the approval expires

A clerk approves a reminder for $2,150. A $650 payment posts before delivery. In an earlier version the approval still counted, even though the customer owed $1,500. The worker now checks current invoice and recipient details before every new delivery attempt. The original approval expires and the revised draft goes back for review. [See the regression test](tests/test_delivery_revalidation.py).

Another test stops a child process after the simulated provider commits a receipt but before the worker records delivery. A fresh process finds the receipt and completes the original item. [See the process test](tests/test_worker_recovery.py).

## Run locally

Use Python 3.11 or newer. The engine uses the standard library. Install the development dependencies for tests and linting.

```sh
python -m pip install -r requirements-dev.txt
make check
node scripts/check_page_data.js
python -m arfollowup demo
python -m arfollowup.worker --db followup.db --once
```

The worker pauses at approval on the first pass. Keep its database and the adjacent `followup.db.mail.db` receipt store together. The sample business date stays fixed. Leases and retries use wall time in the CLI. Use a new pair of files to start over.

## What the results establish

- **Workflow.** A JSON API, SQLite state, versioned approvals, a background worker, masked traces and an audit chain are implemented. Tests interrupt every observed transition of the sample run, with a separate test for a process exit in the delivery window.
- **Classification.** Two scripted classifiers matched 12 and 23 of the same 28 labeled replies. Five misses remain visible in the report. Two incident traces also run as regressions. These are fixtures used during development. The HTTP model adapter has only been tested with mocked responses.
- **Failure simulation.** Across 200 seeds per strategy the blind simulator approves everything. The ideal simulator reads the answer key. These runs exercise the controls and illustrate failure modes. They cannot predict human review accuracy.
- **Limits.** A live service would need ledger and mail connectors, a provider with durable delivery keys and lookup, real identity and tenant boundaries, tested recovery under concurrency and an independent model evaluation. Start with draft-only shadow runs.
