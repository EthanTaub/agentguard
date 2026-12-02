# AgentGuard developer targets
#
# Unix / GitHub Actions (make available):
#   make test          # api + sdk + dashboard typecheck
#   make api-test      # go test ./...
#   make sdk-test      # pytest
#   make dashboard-typecheck
#   make ci            # mirrors CI job scripts locally
#
# Windows (PowerShell) without make — equivalents:
#   api:       cd api; go test ./...
#              (portable Go: %TEMP%\go-portable\go\bin\go.exe test ./...)
#   sdk:       cd sdk; pip install -e ".[dev]"; pytest -q
#   dashboard: cd dashboard; pnpm install; pnpm typecheck; pnpm build
#
# Prefer GNU Make on CI/Linux. On Windows, use the PowerShell commands above
# or install make via chocolatey / Git Bash.

.PHONY: help api api-test dashboard-dev dashboard-typecheck dashboard-build sdk-test test ci

help:
	@echo "Targets: api api-test dashboard-dev dashboard-typecheck dashboard-build sdk-test test ci"

api:
	cd api && go run .

api-test:
	cd api && go test ./...

dashboard-dev:
	cd dashboard && pnpm install && pnpm dev

dashboard-typecheck:
	cd dashboard && pnpm exec tsc --noEmit

dashboard-build:
	cd dashboard && pnpm install && pnpm typecheck && pnpm build

sdk-test:
	cd sdk && pip install -e ".[dev]" && pip install -r requirements-dev.txt && pytest -q

test: api-test sdk-test dashboard-typecheck

ci: test
