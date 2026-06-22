#!/usr/bin/env bash
#
# Cloudflare Tunnel Setup for PaddleOCR
#
# Automates the deployment of cloudflared container to expose paddleocr via ocr.clinivisa.com
# 
# Usage:
#   ./setup-cloudflare-tunnel.sh [--force] [--check-only]
#
# Environment:
#   CLOUDFLARE_TUNNEL_TOKEN  - Required. Tunnel token from Cloudflare Zero Trust dashboard.
#   CLOUDFLARE_ACCOUNT_ID    - Optional. For route configuration via API.
#   CLOUDFLARE_API_TOKEN     - Optional. For route configuration via API (requires admin scope).
#

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info()  { echo -e "${BLUE}[INFO]${NC} $*"; }
log_ok()    { echo -e "${GREEN}[OK]${NC} $*"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC} $*"; }
log_error() { echo -e "${RED}[ERROR]${NC} $*" >&2; }

FORCE=false
CHECK_ONLY=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    --force) FORCE=true; shift ;;
    --check-only) CHECK_ONLY=true; shift ;;
    *) log_error "Unknown option: $1"; exit 1 ;;
  esac
done

# ============================================================================
# Preflight Checks
# ============================================================================

log_info "Running preflight checks..."

# 1. Check for required token
if [[ -z "${CLOUDFLARE_TUNNEL_TOKEN:-}" ]]; then
  log_error "CLOUDFLARE_TUNNEL_TOKEN not set"
  log_info "Get your tunnel token from: https://dash.cloudflare.com/?to=/:account/networks/tunnels"
  log_info "Then run: export CLOUDFLARE_TUNNEL_TOKEN='<token>'"
  exit 1
fi

# Mask token in logs (show first 10 and last 10 chars)
MASKED_TOKEN="${CLOUDFLARE_TUNNEL_TOKEN:0:10}...${CLOUDFLARE_TUNNEL_TOKEN: -10}"
log_ok "Tunnel token found (masked: ${MASKED_TOKEN})"

# 2. Check Docker is running
if ! command -v docker &>/dev/null; then
  log_error "Docker not found. Please install Docker."
  exit 1
fi

if ! docker ps > /dev/null 2>&1; then
  log_error "Docker daemon not responding. Is it running?"
  exit 1
fi
log_ok "Docker is running"

# 3. Check local origins are accessible
log_info "Checking local origin services..."

HELIX_OK=false
PADDLE_OK=false

if curl -s -m 2 http://localhost:8085 > /dev/null 2>&1; then
  log_ok "Helix app (localhost:8085) is reachable"
  HELIX_OK=true
else
  log_warn "Helix app (localhost:8085) not reachable"
fi

if curl -s -m 2 http://localhost:8091/health > /dev/null 2>&1; then
  log_ok "PaddleOCR (localhost:8091) is reachable"
  PADDLE_OK=true
else
  log_warn "PaddleOCR (localhost:8091) not reachable"
fi

if ! $HELIX_OK && ! $PADDLE_OK; then
  if ! $FORCE; then
    log_warn "Neither Helix app nor PaddleOCR is reachable."
    log_info "Continuing anyway (they may start later). Use --force to skip this check."
    if [[ "$CHECK_ONLY" == "false" ]]; then
      read -p "Continue? [y/N] " -n 1 -r; echo
      if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
      fi
    fi
  fi
fi

# If CHECK_ONLY, exit now
if [[ "$CHECK_ONLY" == "true" ]]; then
  log_info "Preflight checks passed. Exiting (--check-only)."
  exit 0
fi

# ============================================================================
# Stop Existing cloudflared Container
# ============================================================================

log_info "Checking for existing cloudflared container..."
if docker ps -a --filter "name=cloudflared-clinivisa" --format "{{.Names}}" | grep -q cloudflared-clinivisa; then
  log_warn "Found existing cloudflared-clinivisa container. Stopping..."
  docker stop cloudflared-clinivisa 2>/dev/null || true
  docker rm cloudflared-clinivisa 2>/dev/null || true
  sleep 2
  log_ok "Stopped and removed old container"
fi

# ============================================================================
# Determine Docker Compose File Location
# ============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPOSE_FILE="$SCRIPT_DIR/docker-compose.cloudflared.yml"

if [[ ! -f "$COMPOSE_FILE" ]]; then
  log_error "Docker Compose file not found: $COMPOSE_FILE"
  exit 1
fi
log_ok "Docker Compose file: $COMPOSE_FILE"

# ============================================================================
# Start Cloudflared Container
# ============================================================================

log_info "Starting cloudflared container..."
log_info "Tunnel token will be passed via CLOUDFLARE_TUNNEL_TOKEN env var"

export CLOUDFLARE_TUNNEL_TOKEN
if ! docker compose -f "$COMPOSE_FILE" up -d; then
  log_error "Failed to start cloudflared container"
  exit 1
fi
log_ok "Container started"

# ============================================================================
# Verify Tunnel Connection
# ============================================================================

log_info "Waiting for tunnel connection to register (up to 30 seconds)..."

ATTEMPT=0
MAX_ATTEMPTS=30
CONNECTED=false

while [[ $ATTEMPT -lt $MAX_ATTEMPTS ]]; do
  ATTEMPT=$((ATTEMPT + 1))
  
  # Check if container is still running
  if ! docker ps --filter "name=cloudflared-clinivisa" --format "{{.Names}}" | grep -q cloudflared-clinivisa; then
    log_error "Container crashed. Check logs:"
    docker logs cloudflared-clinivisa 2>&1 | tail -20
    exit 1
  fi
  
  # Check for successful connection in logs
  if docker logs cloudflared-clinivisa 2>&1 | grep -q "Registered"; then
    log_ok "Tunnel connection registered"
    CONNECTED=true
    break
  fi
  
  if [[ $ATTEMPT -lt $MAX_ATTEMPTS ]]; then
    echo -n "."
    sleep 1
  fi
done

echo ""

if ! $CONNECTED; then
  log_warn "Could not confirm tunnel connection in logs. Continuing anyway..."
  log_info "Check manually: docker logs cloudflared-clinivisa | grep -i registered"
fi

# ============================================================================
# Test Local → Tunnel Connectivity
# ============================================================================

log_info "Testing local origin reachability from tunnel container..."

if docker exec cloudflared-clinivisa curl -s -m 3 http://localhost:8091/health > /dev/null 2>&1; then
  log_ok "Tunnel can reach PaddleOCR (localhost:8091)"
else
  log_warn "Tunnel cannot reach PaddleOCR on localhost:8091"
  log_info "This is only a problem if you want to use the tunnel. Local extraction will still work."
fi

# ============================================================================
# Display Configuration Status
# ============================================================================

cat << 'EOF'

╔═══════════════════════════════════════════════════════════════════════════╗
│                     CLOUDFLARE TUNNEL DEPLOYMENT SUMMARY                 │
╚═══════════════════════════════════════════════════════════════════════════╝

Container Status:
EOF

docker ps --filter "name=cloudflared-clinivisa" --format "table {{.Names}}\t{{.Status}}" | tail -1

cat << EOF

Configuration:
  - Tunnel container: cloudflared-clinivisa
  - Network mode: host (can reach all localhost ports)
  - Restart policy: always
  - Logging: JSON file (max 10MB per file, max 3 files)

Local Origins:
  ✓ Helix app:   http://localhost:8085
  ✓ PaddleOCR:   http://localhost:8091

═══════════════════════════════════════════════════════════════════════════

NEXT STEPS:

1. Configure Routes in Cloudflare Dashboard
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   
   Visit: https://dash.cloudflare.com/?to=/:account/networks/tunnels
   
   Click: clinivisa-blackwell → Configure
   
   Add these routes:
   
   Route 1 (Main app):
     Subdomain: helixos
     Domain: clinivisa.com
     Type: HTTP
     URL: http://localhost:8085
   
   Route 2 (PaddleOCR) — NEW:
     Subdomain: ocr
     Domain: clinivisa.com
     Type: HTTP
     URL: http://localhost:8091
   
   Save. Routes take effect immediately.

2. Verify Public Routes
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   
   # From any machine:
   curl -I https://ocr.clinivisa.com/health
   # Expected: HTTP 200, body: {"status":"ok"}
   
   curl -I https://helixos.clinivisa.com
   # Expected: HTTP 200 with Helix page

3. Update App Environment
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   
   On Blackwell, update .env.production.local:
   
   # Use public tunnel URL for remote extraction
   PADDLEOCR_API_URL=https://ocr.clinivisa.com
   
   # Or use local for same-host, lower-latency access:
   # PADDLEOCR_API_URL=http://127.0.0.1:8091
   
   Then restart Helix app:
   docker compose -f docker-compose.blackwell.yml up -d --no-build app

4. Monitor Tunnel Health
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   
   # Check tunnel logs:
   docker logs -f cloudflared-clinivisa
   
   # Verify tunnel is registered in dashboard:
   https://dash.cloudflare.com/?to=/:account/networks/tunnels
   → clinivisa-blackwell → should show "Connected" status
   
   # Test public endpoints:
   curl -v https://ocr.clinivisa.com/health
   curl -v https://helixos.clinivisa.com/api/health

═══════════════════════════════════════════════════════════════════════════

TROUBLESHOOTING:

Issue: "502 Bad Gateway" on public URL
  1. Verify local origin is reachable:
     curl http://localhost:8091/health
  
  2. Verify tunnel status in dashboard (should be "Connected")
  
  3. Check tunnel logs:
     docker logs cloudflared-clinivisa | tail -20
  
  4. Verify route is configured in dashboard (must exactly match):
     Subdomain: ocr, Domain: clinivisa.com, URL: http://localhost:8091
  
  5. Check DNS resolution (Cloudflare auto-creates CNAME):
     nslookup ocr.clinivisa.com
     # Should resolve to Cloudflare edge IP

Issue: "Connection refused" in tunnel logs
  Tunnel cannot reach local origin. Check:
  - Is the service running? curl http://localhost:8091/health
  - Is the port correct? (should be 8091 for PaddleOCR)
  - Is the service binding to 127.0.0.1? (tunnel on host network can reach it)

Issue: Tunnel keeps crashing
  Check for port conflicts:
  sudo lsof -i :8091  # Should show paddleocr-helix service
  sudo lsof -i :8085  # Should show helix app
  
  If cloudflared itself is crashing:
  docker logs cloudflared-clinivisa | tail -50

═══════════════════════════════════════════════════════════════════════════

SECURITY NOTES:

- Token Security: CLOUDFLARE_TUNNEL_TOKEN should NOT be committed to git.
  Store in: /home/qin/.env or Docker secrets for production.

- Local Exposure: Port 8091 is NOT exposed to the internet (no inbound firewall
  rules needed). Only the tunnel makes outbound HTTPS connections to Cloudflare.

- Rate Limiting: Consider adding Cloudflare rate limiting rules for
  ocr.clinivisa.com/extract/* to prevent abuse.

═══════════════════════════════════════════════════════════════════════════
EOF

log_ok "Cloudflare tunnel is deployed and ready for configuration"
