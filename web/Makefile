.PHONY: test format format-check lint check

test:
	node --test tests/frontend/*.test.mjs

format:
	npx --yes @biomejs/biome format --write .

format-check:
	npx --yes @biomejs/biome format .

lint:
	npx --yes @biomejs/biome lint .

check: format-check lint test
	@echo "WEB CHECKS PASSED"
