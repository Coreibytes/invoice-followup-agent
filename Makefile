.PHONY: lint test eval site check demo replay
lint:  ; ruff check .
test:  ; python -m pytest -q
eval:  ; python -m evals.run_evals --write-report evals/report.md
site:  ; python -m arfollowup.site_data
demo:  ; python -m arfollowup demo
replay: ; npm install --no-save --no-audit --no-fund jsdom@26.1.0 && node --test tests/replay/test_replay_parity.cjs
check: lint test eval site replay ; git diff --exit-code evals/report.md site/data.js
