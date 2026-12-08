#!/usr/bin/env bash
# LOCAL TESTING ONLY: drops and recreates a plain PostgreSQL database, applies the
# Supabase stand-in bootstrap, all migrations and the seed. Never point this at production.
set -euo pipefail
DB="${LOCAL_DB_NAME:-amulya_test}"
PSQL=(psql -v ON_ERROR_STOP=1 -q)
cd "$(dirname "$0")/.."
"${PSQL[@]}" -d postgres -c "drop database if exists ${DB} with (force)" -c "create database ${DB}"
"${PSQL[@]}" -d "$DB" -f supabase/local-test/bootstrap.sql
for f in supabase/migrations/*.sql; do echo "→ $f"; "${PSQL[@]}" -d "$DB" -f "$f"; done
echo "→ supabase/seed.sql"; "${PSQL[@]}" -d "$DB" -f supabase/seed.sql
echo "Local database ${DB} ready."
