#!/usr/bin/env bash
set -euo pipefail

REMOTE_HOST="${BLACKWELL_HOST:-qin@73.107.56.44}"
REMOTE_REPO="${BLACKWELL_REPO:-/home/qin/helix-os-prod}"
MIGRATION_FILE="${MIGRATION_FILE:-scripts/db/migrations/20260621_agent_memory_layer.sql}"
TUNNEL_PORT="${TUNNEL_PORT:-15436}"
POSTGRES_REMOTE_PORT="${POSTGRES_REMOTE_PORT:-5436}"

QDRANT_COLLECTION_A="${QDRANT_COLLECTION_A:-tenant_a_mem}"
QDRANT_COLLECTION_B="${QDRANT_COLLECTION_B:-tenant_b_mem}"

NEO4J_USER="${NEO4J_USERNAME:-neo4j}"
NEO4J_PASSWORD="${NEO4J_PASSWORD:-helixNeo4j2026}"

START_SERVICES=false
RUN_RESTFUL_SMOKE=true

while [[ $# -gt 0 ]]; do
  case "$1" in
    --start-services)
      START_SERVICES=true
      ;;
    --skip-restful-smoke)
      RUN_RESTFUL_SMOKE=false
      ;;
    *)
      echo "Unknown option: $1"
      echo "Usage: $0 [--start-services] [--skip-restful-smoke]"
      exit 2
      ;;
  esac
  shift
done

PASS_COUNT=0
FAIL_COUNT=0

pass() {
  echo "PASS: $1"
  PASS_COUNT=$((PASS_COUNT + 1))
}

fail() {
  echo "FAIL: $1"
  FAIL_COUNT=$((FAIL_COUNT + 1))
}

run_step() {
  local label="$1"
  shift
  if "$@"; then
    pass "$label"
  else
    fail "$label"
  fi
}

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || {
    echo "Missing required command: $1"
    exit 1
  }
}

require_cmd ssh
require_cmd curl
require_cmd base64
require_cmd python3

if [[ ! -f "$MIGRATION_FILE" ]]; then
  echo "Missing migration file: $MIGRATION_FILE"
  exit 1
fi

echo "=== Blackwell memory checkpoint runner ==="
echo "Remote host: $REMOTE_HOST"
echo "Remote repo: $REMOTE_REPO"
echo "Migration file: $MIGRATION_FILE"

echo
echo "[1/8] Remote connectivity"
run_step "SSH connectivity" ssh -o BatchMode=yes -o ConnectTimeout=10 "$REMOTE_HOST" 'hostname >/dev/null'

check_tcp() {
  local host="$1"
  local port="$2"
  local timeout_s="${3:-3}"
  python3 - "$host" "$port" "$timeout_s" <<'PY'
import socket
import sys

host = sys.argv[1]
port = int(sys.argv[2])
timeout = float(sys.argv[3])

sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
sock.settimeout(timeout)
try:
  sock.connect((host, port))
except Exception:
  sys.exit(1)
finally:
  sock.close()
PY
}

if [[ "$START_SERVICES" == "true" ]]; then
  echo
echo "[2/8] Start memory services from docker-compose.blackwell.yml"
  run_step "Start qdrant/neo4j/postgres services" ssh -o BatchMode=yes "$REMOTE_HOST" "cd '$REMOTE_REPO' && (docker compose version >/dev/null 2>&1 && docker compose -f docker-compose.blackwell.yml up -d qdrant neo4j postgres-episodic || docker-compose -f docker-compose.blackwell.yml up -d qdrant neo4j postgres-episodic)"
else
  echo
echo "[2/8] Service start skipped (use --start-services to enable)"
fi

echo
echo "[3/8] Container runtime status"
run_step "Qdrant running" ssh -o BatchMode=yes "$REMOTE_HOST" "docker inspect --format '{{.State.Status}}' socraticode-qdrant | grep -q '^running$'"
run_step "Neo4j running" ssh -o BatchMode=yes "$REMOTE_HOST" "docker inspect --format '{{.State.Status}}' helix-memory-neo4j | grep -q '^running$'"
run_step "Postgres running" ssh -o BatchMode=yes "$REMOTE_HOST" "docker inspect --format '{{.State.Status}}' helix-memory-postgres | grep -q '^running$'"

echo
echo "[4/8] Apply PostgreSQL + pgvector migration"
run_step "Apply migration SQL" bash -lc "cat '$MIGRATION_FILE' | ssh -o BatchMode=yes '$REMOTE_HOST' 'docker exec -i helix-memory-postgres psql -U helix -d helix_episodic -v ON_ERROR_STOP=1 -f - >/dev/null'"

run_step "Verify vector extension" ssh -o BatchMode=yes "$REMOTE_HOST" "docker exec -i helix-memory-postgres psql -U helix -d helix_episodic -tAc \"SELECT extname FROM pg_extension WHERE extname='vector'\" | grep -q '^vector$'"
run_step "Verify memory tables" ssh -o BatchMode=yes "$REMOTE_HOST" "docker exec -i helix-memory-postgres psql -U helix -d helix_episodic -tAc \"SELECT count(*) FROM information_schema.tables WHERE table_name IN ('memory_events','memory_gateway_audit')\" | grep -q '^2$'"

echo
echo "[5/8] Endpoint reachability (Cloudflare + local TCP)"
run_step "Qdrant Cloudflare endpoint" bash -lc "curl --max-time 12 -fsS https://qdrant.clinivisa.com/healthz >/dev/null"
run_step "Neo4j Cloudflare endpoint" bash -lc "curl --max-time 12 -fsS https://neo4j.clinivisa.com >/dev/null"
if check_tcp 73.107.56.44 "$POSTGRES_REMOTE_PORT" 3; then
  pass "Postgres TCP direct"
else
  echo "WARN: Postgres TCP direct not reachable from local network; continuing with SSH tunnel validation"
fi

echo
echo "[6/8] SSH tunnel validation for PostgreSQL"
TUNNEL_PID=""
if ssh -o ExitOnForwardFailure=yes -o BatchMode=yes -f -N -L "${TUNNEL_PORT}:localhost:${POSTGRES_REMOTE_PORT}" "$REMOTE_HOST"; then
  run_step "Tunnel port reachable" check_tcp 127.0.0.1 "$TUNNEL_PORT" 3
  TUNNEL_PID="$(pgrep -f "ssh -o ExitOnForwardFailure=yes -o BatchMode=yes -f -N -L ${TUNNEL_PORT}:localhost:${POSTGRES_REMOTE_PORT} ${REMOTE_HOST}" || true)"
else
  fail "Create SSH tunnel"
fi

if [[ -n "$TUNNEL_PID" ]]; then
  kill "$TUNNEL_PID" >/dev/null 2>&1 || true
fi

echo
echo "[7/8] Tenant isolation checks"
run_step "Qdrant tenant-scoped collections" ssh -o BatchMode=yes "$REMOTE_HOST" "
  set -e
  curl -sS -X PUT http://localhost:6333/collections/${QDRANT_COLLECTION_A} -H 'Content-Type: application/json' -d '{\"vectors\":{\"size\":3,\"distance\":\"Cosine\"}}' >/dev/null
  curl -sS -X PUT http://localhost:6333/collections/${QDRANT_COLLECTION_B} -H 'Content-Type: application/json' -d '{\"vectors\":{\"size\":3,\"distance\":\"Cosine\"}}' >/dev/null
  curl -sS -X PUT http://localhost:6333/collections/${QDRANT_COLLECTION_A}/points -H 'Content-Type: application/json' -d '{\"points\":[{\"id\":1001,\"vector\":[0.1,0.2,0.3],\"payload\":{\"tenantId\":\"tenant_a\"}}]}' >/dev/null
  curl -sS -X PUT http://localhost:6333/collections/${QDRANT_COLLECTION_B}/points -H 'Content-Type: application/json' -d '{\"points\":[{\"id\":2001,\"vector\":[0.3,0.2,0.1],\"payload\":{\"tenantId\":\"tenant_b\"}}]}' >/dev/null
  A=\$(curl -sS -X POST http://localhost:6333/collections/${QDRANT_COLLECTION_A}/points/count -H 'Content-Type: application/json' -d '{\"exact\":true}' | sed -n 's/.*\"count\":\([0-9]*\).*/\1/p')
  B=\$(curl -sS -X POST http://localhost:6333/collections/${QDRANT_COLLECTION_B}/points/count -H 'Content-Type: application/json' -d '{\"exact\":true}' | sed -n 's/.*\"count\":\([0-9]*\).*/\1/p')
  test "\$A" = "1" -a "\$B" = "1"
"

run_step "Neo4j tenant-scoped nodes" ssh -o BatchMode=yes "$REMOTE_HOST" "
  set -e
  AUTH=\$(printf '%s' '${NEO4J_USER}:${NEO4J_PASSWORD}' | base64)
  OUT=\$(cat <<'JSON' | curl -sS -X POST http://localhost:7474/db/neo4j/tx/commit -H \"Authorization: Basic \$AUTH\" -H 'Content-Type: application/json' -d @-
{
  \"statements\": [
    {\"statement\": \"MERGE (a:Decision {tenantId: 'tenant_a', sessionId: 'cp_a', agent: 'checkpoint'}) SET a.updatedAt = datetime()\"},
    {\"statement\": \"MERGE (b:Decision {tenantId: 'tenant_b', sessionId: 'cp_b', agent: 'checkpoint'}) SET b.updatedAt = datetime()\"},
    {\"statement\": \"MATCH (d:Decision) WHERE d.tenantId IN ['tenant_a','tenant_b'] RETURN d.tenantId AS tenant, count(d) AS c ORDER BY tenant\"}
  ]
}
JSON
)
  echo \"\$OUT\" | grep -q '\"errors\":\[\]'
  echo \"\$OUT\" | grep -q '\"tenant_a\"'
  echo \"\$OUT\" | grep -q '\"tenant_b\"'
"

run_step "Postgres tenant-scoped rows" ssh -o BatchMode=yes "$REMOTE_HOST" "docker exec -i helix-memory-postgres psql -U helix -d helix_episodic <<'SQL' >/dev/null
INSERT INTO memory_events (id, tenant_id, session_id, agent, event_type, payload)
VALUES
  (gen_random_uuid(), 'tenant_a', 'cp_a', 'checkpoint', 'decision', jsonb_build_object('source','checkpoint')),
  (gen_random_uuid(), 'tenant_b', 'cp_b', 'checkpoint', 'decision', jsonb_build_object('source','checkpoint'));

SELECT tenant_id, count(*) AS c
FROM memory_events
WHERE tenant_id IN ('tenant_a','tenant_b')
GROUP BY tenant_id
ORDER BY tenant_id;
SQL"

echo
echo "[8/8] RESTful smoke checks"
if [[ "$RUN_RESTFUL_SMOKE" == "true" ]]; then
  if curl -sS -o /dev/null --max-time 2 http://localhost:3000/; then
    run_step "Routes return 200 and stable warm hit" bash -lc '
      for p in / /command-center /insights /research-notebook; do
        c1=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000${p}")
        c2=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000${p}")
        if [[ "$c1" != "200" || "$c2" != "200" ]]; then
          exit 1
        fi
      done
    '
  else
    fail "RESTful smoke skipped: localhost:3000 not reachable"
  fi
else
  echo "Skipping restful smoke by request"
fi

echo
echo "=== Summary ==="
echo "Passed: $PASS_COUNT"
echo "Failed: $FAIL_COUNT"

if [[ "$FAIL_COUNT" -gt 0 ]]; then
  exit 1
fi

exit 0
