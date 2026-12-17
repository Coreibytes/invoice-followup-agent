.PHONY: lint test eval site check demo
lint:  ; ruff check .
test:  ; python -m pytest -q
eval:  ; python -m evals.run_evals --write-report evals/report.md
site:  ; python -m arfollowup.site_data
demo:  ; python -m arfollowup demo
check: lint test eval site ; git diff --exit-code evals/report.md site/data.js
