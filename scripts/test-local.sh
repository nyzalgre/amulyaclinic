#!/usr/bin/env bash
# Full local verification: lint → typecheck → fresh DB → RLS tests → production build →
# start app + fake Supabase gateway → end-to-end browser tests.
# Requirements: PostgreSQL 15+ with pgcrypto (local), Node 20+, Python 3 + Playwright + Chrome.
set -euo pipefail
cd "$(dirname "$0")/.."

export LOCAL_DB_NAME="${LOCAL_DB_NAME:-amulya_test}"
export PORT_APP="${PORT_APP:-3200}"
export PORT_GW="${PORT_GW:-54321}"
export NEXT_PUBLIC_SITE_URL="http://localhost:${PORT_APP}"
export NEXT_PUBLIC_SUPABASE_URL="http://localhost:${PORT_GW}"
export NEXT_PUBLIC_SUPABASE_ANON_KEY="local-test-anon-key"
export SUPABASE_SERVICE_ROLE_KEY="local-service-role-key"
export SERVICE_KEY="$SUPABASE_SERVICE_ROLE_KEY"
export DATABASE_URL="${LOCAL_DATABASE_URL:-postgresql://${PGUSER:-$(whoami)}@localhost/${LOCAL_DB_NAME}?host=/var/run/postgresql}"
export DATABASE_SSL=disable
export RATE_LIMIT_SALT="local-test-salt-0123456789"
export ENQUIRY_MIN_FILL_MS=1200
export EMAIL_PROVIDER=none
export NEXT_TELEMETRY_DISABLED=1

[ "${SKIP_STATIC:-}" = 1 ] || { echo "▸ lint"; npm run -s lint; }
[ "${SKIP_STATIC:-}" = 1 ] || { echo "▸ typecheck"; npm run -s typecheck; }
echo "▸ database";   npm run -s db:seed:generate && bash scripts/db-local-reset.sh
echo "▸ RLS tests";  bash tests/rls/run.sh
echo "▸ build";      npx next build > /tmp/amulya-build.log 2>&1 || { tail -40 /tmp/amulya-build.log; exit 1; }
tail -5 /tmp/amulya-build.log

stop_servers() { pkill -f "fake-gateway.mjs" 2>/dev/null || true; pkill -f "next start -p ${PORT_APP}" 2>/dev/null || true; pkill -f "next-server" 2>/dev/null || true; }
cleanup() { kill "${GW_PID:-}" "${APP_PID:-}" 2>/dev/null || true; stop_servers; }
stop_servers; sleep 0.5
trap cleanup EXIT
PORT=$PORT_GW node supabase/local-test/fake-gateway.mjs > /tmp/amulya-gateway.log 2>&1 & GW_PID=$!
npx next start -p "$PORT_APP" > /tmp/amulya-app.log 2>&1 & APP_PID=$!
for i in $(seq 1 40); do curl -sf -o /dev/null "http://localhost:${PORT_APP}/" && break; sleep 0.5; done

ADMIN_EMAIL=admin@amulya.test ADMIN_PASSWORD='correct-horse-battery-staple' ADMIN_NAME='Test Admin' npm run -s admin:create

echo "▸ end-to-end"
APP_URL="http://localhost:${PORT_APP}" python3 tests/e2e/run_e2e.py
