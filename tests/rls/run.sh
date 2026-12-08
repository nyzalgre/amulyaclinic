#!/usr/bin/env bash
# Runs the RLS test-suite against the LOCAL test database (never production).
set -euo pipefail
DB="${LOCAL_DB_NAME:-amulya_test}"
cd "$(dirname "$0")/../.."
out=$(psql -d "$DB" -X -q -f tests/rls/rls_test.sql 2>&1) || { echo "$out"; echo "RLS tests FAILED"; exit 1; }
echo "$out" | grep -E "PASS|FAIL|ERROR" | sed 's/^psql:[^:]*:[0-9]*: NOTICE:  //'
echo "$out" | grep -q "FAIL\|ERROR" && { echo "RLS tests FAILED"; exit 1; } || echo "All RLS tests passed."
