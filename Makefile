
SHELL := /bin/zsh

# Makefile for TripRecommendator
# Targets: start/stop/restart/build/expose/health/logs/deps-reset

PORT ?= 3000
SERVER := server/dist/server.js
LOG := server/server.log

.PHONY: help start stop restart build compile expose link health logs deps-reset deps-rm

help:
	@echo "TripRecommendator — Makefile targets"
	@echo
	@echo "  make start     # start server in background (logs -> $(LOG))"
	@echo "  make stop      # stop server"
	@echo "  make restart   # restart server"
	@echo "  make build     # run frontend/server build if configured"
	@echo "  make expose    # print URL(s) to open the site (localhost and LAN)"
	@echo "  make deps-reset # remove and reinstall dependencies for server/frontend if present"
	@echo "  make deps-rm   # remove node_modules folders (root, server, frontend)"
	@echo "  make health    # curl the health endpoint"
	@echo "  make logs      # tail server logs"

# Start server in background and write PID
start:
	@mkdir -p $$(dirname $(LOG))
	@nohup node $(SERVER) > $(LOG) 2>&1 & echo $$! > .server_pid
	@echo "started $$(cat .server_pid)"

# Stop server
stop:
	-@pkill -f "$(SERVER)" || true
	-@rm -f .server_pid || true

restart: stop start

# Build: optional frontend/server build if configured
build:
	@echo "Running build (safe no-op if not configured)"
	@if [ -f frontend/package.json ]; then \
		(cd frontend && npm install --no-audit --no-fund && npm run build) || echo "frontend build skipped/failed"; \
	fi
	@if [ -f server/tsconfig.server.json ]; then \
		if command -v tsc >/dev/null 2>&1; then (cd server && tsc -p tsconfig.server.json) || echo "server tsc build failed"; \
		else echo "tsc not installed; skipping server TypeScript build"; fi; \
	fi

compile: build

# Expose: show docker mapping if api service is running, otherwise show local & LAN URLs
expose:
	@echo "Checking service..."
	@if docker compose ps -q api >/dev/null 2>&1; then \
		MAPPING=$$(docker compose port api $(PORT) 2>/dev/null || true); \
		if [ -n "$$MAPPING" ]; then \
			HOST=$$(echo $$MAPPING | awk -F: '{print $$1}'); \
			HPORT=$$(echo $$MAPPING | awk -F: '{print $$2}'); \
			if [ "$$HOST" = "0.0.0.0" ] || [ "$$HOST" = "::" ]; then HOST=localhost; fi; \
			echo "Open in browser: http://$$HOST:$$HPORT/"; \
			exit 0; \
		fi; \
	fi; \
	# fallback to local
	@echo "Local: http://localhost:$(PORT)/"
	@IP=$$(ip route get 1.1.1.1 2>/dev/null | awk '{print $$7; exit}' || hostname -I | awk '{print $$1}'); \
	@if [ -n "$$IP" ]; then echo "On your LAN: http://$$IP:$(PORT)/"; fi

link: expose

# Remove and reinstall dependencies for server and frontend (if package.json exists)
# CAUTION: may consume disk space; only run if you have room
deps-reset:
	@echo "Resetting dependencies (server and frontend if present)..."
	@if [ -f server/package.json ]; then \
		echo "-> server: removing node_modules (if any) and reinstalling"; \
		rm -rf server/node_modules || true; \
		(cd server && npm cache clean --force && npm install --no-audit --no-fund) || echo "server npm install failed"; \
	fi
	@if [ -f frontend/package.json ]; then \
		echo "-> frontend: removing node_modules (if any) and reinstalling"; \
		rm -rf frontend/node_modules || true; \
		(cd frontend && npm cache clean --force && npm install --no-audit --no-fund) || echo "frontend npm install failed"; \
	fi
	@echo "deps-reset complete"

deps-rm:
	@echo "Removing node_modules (root, server, frontend) if present..."
	@if [ -d server/node_modules ]; then rm -rf server/node_modules && echo "removed server/node_modules"; else echo "server/node_modules not present"; fi
	@if [ -d frontend/node_modules ]; then rm -rf frontend/node_modules && echo "removed frontend/node_modules"; else echo "frontend/node_modules not present"; fi
	@if [ -d node_modules ]; then rm -rf node_modules && echo "removed root node_modules"; else echo "root node_modules not present"; fi

logs:
	@mkdir -p $$(dirname $(LOG))
	@tail -n 200 $(LOG) 2>/dev/null || echo "no logs yet"

health:
	@curl -sS http://localhost:$(PORT)/api/health || echo "health check failed"
