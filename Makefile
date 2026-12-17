.PHONY: check test test-frontend format lint build sanitize server-check web-check

check: server-check web-check

server-check:
	$(MAKE) -C server check

web-check:
	$(MAKE) -C web check

test: build
	$(MAKE) -C server test
	$(MAKE) -C web test

test-frontend:
	$(MAKE) -C web test

format:
	$(MAKE) -C server format
	$(MAKE) -C web format

lint:
	$(MAKE) -C server lint
	$(MAKE) -C web lint

build:
	$(MAKE) -C server build

sanitize:
	$(MAKE) -C server sanitize
