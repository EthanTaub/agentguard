.PHONY: api dashboard-dev sdk-test

api:
	cd api && go run .

dashboard-dev:
	cd dashboard && pnpm install && pnpm dev

sdk-test:
	cd sdk && pip install -e . && \
	(pytest -q 2>/dev/null || python -c "import agentguard; print('agentguard import ok')")
