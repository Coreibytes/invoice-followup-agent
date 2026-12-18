.PHONY: lint test eval site check demo replay
lint:  ; ruff check .
test:  ; python -m pytest -q
eval:  ; python -m evals.run_evals --write-report evals/report.md
site:  ; python -m arfollowup.site_data
demo:  ; python -m arfollowup demo
replay:
	npm install --no-save --ignore-scripts --no-audit --no-fund jsdom@26.1.0
	node --test tests/replay/test_*.cjs
	node tests/replay/batch_matrix.cjs
	node tests/replay/batch_matrix.cjs --crash
check: lint test eval site replay
	node scripts/check_page_data.js
	git diff --exit-code evals/report.md site/data.js
