# Invoice follow-up agent

Halcyon disputes **$42,750** and asks for reminders to stop. Another **$6,100** is overdue on the same account. Should the second reminder go out?

[Open the published demo](https://coreibytes.github.io/invoice-followup-agent/) · [Design notes](docs/DESIGN.md) · [Evaluation results](evals/report.md)

The baseline queues both reminders. The revised rules escalate the dispute to an accounts receivable manager and hold the other invoice. The account-wide pause is an explicit policy choice. A manager can release it after checking the latest correspondence.

This independent portfolio project by Habib Ferdous uses synthetic records, scripted classifiers and a simulated mail provider. The browser replays decisions recorded by the Python engine. No customer records, live accounting connection or outbound email are involved. GitHub Pages serves the main branch. To inspect a review branch, run it locally.

## Try the three failure cases

1. **An unrelated customer disputes an invoice.** Open **Run it**, run the overnight pass and switch to **Manager**. Approve all three drafts. In **Simulate a crash or a new dispute**, select INV-2043 and register the dispute. Send the approved drafts. Brightline escalates. Northwind and Atlas each get a distinct simulated receipt. Open **Trace** to see the reviewer and the new reply.
2. **The balance changes.** On **Start**, apply the $650 payment. The prior $2,150 approval expires. A clerk approves $1,500. After a crash, a replacement worker finds the same receipt. This example runs separately from the review queue.
3. **The provider accepts a reminder, then the worker crashes.** Reset **Run it**. Approve INV-2043 as the clerk, enable the crash option and send. Start a new worker. The expected result is one provider acceptance and zero duplicates. The optional unsafe comparison shows the cost of retrying blindly.

## Run the branch

Use Python 3.11+, Node.js 22+, npm, Git and Make. The Python engine uses the standard library. The checks install jsdom locally.

```sh
python -m pip install -r requirements-dev.txt
make check
python -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open [the local replay](http://127.0.0.1:8000/). To exercise the engine itself, run these commands in another terminal.

```sh
python -m arfollowup demo
python -m arfollowup.worker --db followup.db --once
```

The first worker pass pauses for human approval. Keep the workflow database and its adjacent `followup.db.mail.db` receipt store together. The simulator starts at the sample business date and preserves elapsed time across restarts. Use a fresh pair of files for an independent run.

## Read the evidence

- [Generated report](evals/report.md) gives the classifier scores, release gates, and separate counts for prohibited sends, wrong messages and unnecessary holds. The same author wrote the replies and rules. Earlier results used different labels for c13 and c15.
- [Replay comparison](tests/replay/batch_matrix.cjs) compares the browser against Python for every nonempty approval subset of both sample queues, with zero or one late dispute. It runs both normally and with crash recovery enabled. It compares all invoice states and the receipt count. [Trace tests](tests/replay/test_multi_replay.cjs) check who approved each message and what evidence the reviewer sees.
- [Recovery tests](tests/test_retry_reconciliation.py) cover delayed receipt visibility and contradictory evidence. A [subprocess test](tests/test_worker_recovery.py) stops a worker after the provider commits its receipt.
- Blind approval accepts every draft, including mistakes injected by the tests. The ideal simulator gets the answer key. Neither measures human performance. The HTTP model adapter has only been tested with mocked responses.

A customer pilot would need an authoritative ledger, a provider contract for receipts and deduplication, tenant isolation, managed identity, and a separate evaluation on unseen replies. Start with draft-only review and measure how often finance staff override the proposed action.
