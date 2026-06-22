# PaddleOCR + Cloudflare Tunnel Integration Guide

Complete workflow for deploying PaddleOCR to Blackwell and exposing it via `ocr.clinivisa.com` through Cloudflare Tunnel.

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────┐
│  Helix App (Next.js)                                         │
│  - app/api/protocol/upload/route.ts                          │
│  - PADDLEOCR_API_URL env var                                 │
└──────┬───────────────────────────────────────────────────────┘
       │
       ├─► Option A: Local (fast, same-host)
       │   http://127.0.0.1:8091/extract/v1/extract
       │
       └─► Option B: Public via tunnel (external access)
           https://ocr.clinivisa.com/extract/v1/extract
                ↓ (CFTLS)
           cloudflared-clinivisa container (host network)
                ↓
           paddleocr-helix systemd service (port 8091)
```

## Phase 1: Deploy PaddleOCR Service (Blackwell)

### Step 1.1: Sync Infrastructure Files to Blackwell

From your development machine:

```bash
# Sync paddleocr infrastructure directory
rsync -avz infrastructure/paddleocr/ root@blackwell:/opt/helix-os/infrastructure/paddleocr/

# Verify sync completed
ssh root@blackwell 'ls -la /opt/helix-os/infrastructure/paddleocr/'
```

### Step 1.2: Deploy Service

On Blackwell:

```bash
ssh root@blackwell

cd /opt/helix-os

# Make deployment script executable
chmod +x infrastructure/paddleocr/deploy-blackwell.sh

# Run automated deployment
./infrastructure/paddleocr/deploy-blackwell.sh --force

# Verify service is running
systemctl status paddleocr-helix
journalctl -u paddleocr-helix -f  # Watch logs

# Health check
curl http://127.0.0.1:8091/health
# Expected: {"status":"ok"}
```

**Expected Output:**
```
● paddleocr-helix.service - PaddleOCR FastAPI Service
   Loaded: loaded (/etc/systemd/system/paddleocr-helix.service; enabled; preset: disabled)
   Active: active (running) since 2026-01-15 10:30:00 UTC; 5s ago
   Main PID: 12345 (docker)
   CGroup: /system.slice/paddleocr-helix.service
           └─12345 /usr/bin/docker run ...

Status: ✓ RUNNING
```

### Step 1.3: Verify Local Extraction

```bash
# Download a test PDF
curl -o /tmp/test.pdf "https://example.com/sample.pdf"

# Test extraction (local origin)
curl -X POST http://127.0.0.1:8091/extract/v1/extract \
  -F "file=@/tmp/test.pdf" \
  -H "Content-Type: multipart/form-data" \
  -s | jq .

# Expected response:
# {
#   "text": "extracted text from pdf...",
#   "method": "paddleocr",
#   "confidence": 0.95,
#   "page_count": 5
# }
```

---

## Phase 2: Setup Cloudflare Tunnel for Public Access

### Step 2.1: Prepare Tunnel Token

Get your tunnel token from Cloudflare dashboard:

1. Visit https://dash.cloudflare.com/?to=/:account/networks/tunnels
2. Find or create tunnel named `clinivisa-blackwell`
3. Click **Configure** → **Connectors**
4. Copy the **Install connectortoken** (starts with `eyJ...`)
5. Store securely (do NOT commit to git)

### Step 2.2: Deploy Cloudflared Container (on Blackwell)

On Blackwell:

```bash
ssh root@blackwell

cd /opt/helix-os

# Set tunnel token (from Cloudflare dashboard)
export CLOUDFLARE_TUNNEL_TOKEN="eyJ...<paste-full-token>...=="

# Run tunnel deployment script
chmod +x infrastructure/paddleocr/setup-cloudflare-tunnel.sh
./infrastructure/paddleocr/setup-cloudflare-tunnel.sh --force

# Script will:
# 1. Verify Docker is running
# 2. Check local origins are accessible (8085, 8091)
# 3. Start cloudflared container
# 4. Verify tunnel connection
# 5. Show next steps
```

**Expected Output:**
```
[INFO] Running preflight checks...
[OK] Tunnel token found (masked: eyJ0eXA...CRe==)
[OK] Docker is running
[OK] Helix app (localhost:8085) is reachable
[OK] PaddleOCR (localhost:8091) is reachable
[INFO] Starting cloudflared container...
[OK] Container started
[INFO] Waiting for tunnel connection to register...
[OK] Tunnel connection registered
```

### Step 2.3: Verify Tunnel is Connected

Check Cloudflare dashboard:

1. Go to https://dash.cloudflare.com/?to=/:account/networks/tunnels
2. Find `clinivisa-blackwell` tunnel
3. Should show **"Connected"** with recent timestamp (within last minute)
4. Click **Connectors** tab — should show 1 active connection

If not connected:
```bash
# Check container logs
docker logs -f cloudflared-clinivisa

# Look for lines like:
# "Registered tunnel connection"
# "Listening for control messages"
# "All subsystems started successfully"
```

### Step 2.4: Configure Tunnel Routes (Cloudflare Dashboard)

In Cloudflare dashboard:

1. Go to **Zero Trust** → **Networks** → **Tunnels** → **clinivisa-blackwell**
2. Click **Configure**
3. Under **Public Hostnames**, add or verify these routes:

**Route 1: Main Helix App** (should already exist)
```
Subdomain: helixos
Domain: clinivisa.com
Type: HTTP
URL: http://localhost:8085
```

**Route 2: PaddleOCR** (NEW — add if not present)
```
Subdomain: ocr
Domain: clinivisa.com
Type: HTTP
URL: http://localhost:8091
```

4. Click **Save** — routes take effect immediately (no restart needed)

### Step 2.5: Test Public Endpoints

From any machine (not necessarily Blackwell):

```bash
# Test PaddleOCR public endpoint
curl -I https://ocr.clinivisa.com/health
# Expected: HTTP 200 OK

curl -s https://ocr.clinivisa.com/health | jq .
# Expected: {"status":"ok"}

# Test Helix app
curl -I https://helixos.clinivisa.com
# Expected: HTTP 200 OK with HTML
```

If you get `502 Bad Gateway`:
- See **Troubleshooting** section below

---

## Phase 3: Integrate Public Endpoint with Helix App

### Step 3.1: Update Environment

On Blackwell, edit `.env.production.local`:

```bash
ssh root@blackwell

# Option A: Local service (recommended — fastest, no tunnel latency)
cat >> /home/qin/.env.production.local << 'EOF'
PADDLEOCR_API_URL=http://127.0.0.1:8091
PADDLEOCR_PROTOCOL_EXTRACT_ENABLED=true
PADDLEOCR_PROTOCOL_CLASSIFY_ENABLED=true
PADDLEOCR_EXTRACT_TIMEOUT_MS=30000
PADDLEOCR_CLASSIFY_TIMEOUT_MS=20000
PADDLEOCR_FALLBACK_TO_LOCAL=true
EOF

# Option B: Public tunnel (if external callers need direct access)
# cat >> /home/qin/.env.production.local << 'EOF'
# PADDLEOCR_API_URL=https://ocr.clinivisa.com
# PADDLEOCR_PROTOCOL_EXTRACT_ENABLED=true
# PADDLEOCR_PROTOCOL_CLASSIFY_ENABLED=true
# PADDLEOCR_EXTRACT_TIMEOUT_MS=40000  # higher timeout for tunnel
# PADDLEOCR_CLASSIFY_TIMEOUT_MS=25000
# PADDLEOCR_FALLBACK_TO_LOCAL=true
# EOF
```

### Step 3.2: Restart Helix App (No Full Build Needed)

```bash
# Just restart app container with existing image
# (env vars are read at request time)
docker compose -f docker-compose.blackwell.yml up -d --no-build app

# Verify restart
docker ps | grep helix-os-prod-app

# Watch logs
docker logs -f helix-os-prod-app
```

### Step 3.3: Test End-to-End Extraction

```bash
# 1. From Helix app (local extraction)
curl -X POST http://127.0.0.1:8085/api/protocol/upload \
  -F "file=@/path/to/protocol.pdf" \
  -H "Authorization: Bearer <token>" \
  -s | jq .

# Expected logs in Helix container:
# [Protocol Upload API] Remote Paddle extraction successful
# [Protocol Upload API] Using extraction from remote service
```

---

## Phase 4: Production Validation

### Health Checks

```bash
# Local origin (from Blackwell CLI)
curl http://127.0.0.1:8091/health

# Tunnel container (from Blackwell CLI)
docker ps | grep cloudflared-clinivisa

# Public endpoint (from anywhere)
curl https://ocr.clinivisa.com/health

# Tunnel status (Cloudflare dashboard)
# https://dash.cloudflare.com/?to=/:account/networks/tunnels
# → clinivisa-blackwell → should show "Connected"
```

### Performance Benchmark

```bash
# Local extraction (baseline)
time curl -X POST http://127.0.0.1:8091/extract/v1/extract \
  -F "file=@test.pdf" \
  -s | jq .

# Public tunnel extraction
time curl -X POST https://ocr.clinivisa.com/extract/v1/extract \
  -F "file=@test.pdf" \
  -s | jq .

# Expected overhead: ~50-100ms for tunnel TLS + network round-trip
```

---

## Troubleshooting

### Symptom: `502 Bad Gateway` on `https://ocr.clinivisa.com`

**Cause 1: Local origin not accessible**
```bash
# Check PaddleOCR is running
curl http://127.0.0.1:8091/health
# If fails, restart service:
systemctl restart paddleocr-helix

# Check logs
journalctl -u paddleocr-helix -n 50
```

**Cause 2: Tunnel not connected**
```bash
# Check container logs
docker logs cloudflared-clinivisa | grep -i "registered\|error"

# If not connected, restart tunnel
docker restart cloudflared-clinivisa
sleep 10

# Verify in dashboard: should show "Connected" within 30 seconds
```

**Cause 3: Route not configured in Cloudflare**
```bash
# Verify in dashboard:
# Zero Trust → Networks → Tunnels → clinivisa-blackwell → Configure
# Should have row: ocr.clinivisa.com → http://localhost:8091

# If missing, add it manually (see Step 2.4 above)
```

**Cause 4: DNS not resolving**
```bash
# From your machine:
nslookup ocr.clinivisa.com

# Should resolve to Cloudflare IP (e.g., 104.16.1.1)
# If not, Cloudflare may not have auto-created the DNS record
# Manually create in Cloudflare DNS dashboard
```

### Symptom: Tunnel keeps crashing

```bash
# Check logs
docker logs cloudflared-clinivisa | tail -50

# Common causes:
# - Token expired: regenerate and update CLOUDFLARE_TUNNEL_TOKEN
# - Invalid token: copy-paste errors in token string
# - Port conflict: another process using port 8091
```

### Symptom: Extraction times out

```bash
# If local extraction works but public times out:
# 1. Verify tunnel is connected:
docker logs cloudflared-clinivisa | grep "Registered"

# 2. Increase timeout in app env:
# PADDLEOCR_EXTRACT_TIMEOUT_MS=60000  # 60 seconds

# 3. Check tunnel latency:
curl -w "Total time: %{time_total}s\n" https://ocr.clinivisa.com/health
# Should be <500ms from Cloudflare edge
```

---

## Maintenance

### Restart Service

```bash
# Restart PaddleOCR service
systemctl restart paddleocr-helix

# Restart tunnel
docker restart cloudflared-clinivisa

# Restart both
systemctl restart paddleocr-helix && docker restart cloudflared-clinivisa
```

### View Logs

```bash
# PaddleOCR service logs (systemd)
journalctl -u paddleocr-helix -f  # Follow
journalctl -u paddleocr-helix -n 100  # Last 100 lines

# Tunnel logs (Docker)
docker logs -f cloudflared-clinivisa

# Helix app logs (Docker)
docker logs -f helix-os-prod-app | grep -i paddle
```

### Rotate Tunnel Token

```bash
# 1. In Cloudflare dashboard: Tunnels → clinivisa-blackwell → Settings → Generate Token
# 2. Copy new token
# 3. On Blackwell:
export CLOUDFLARE_TUNNEL_TOKEN="<new-token>"
docker restart cloudflared-clinivisa

# 4. Verify reconnected within 30 seconds
docker logs cloudflared-clinivisa | tail -5
```

---

## Rollback / Disable Public Endpoint

### Remove Public Route (Keep Local Service)

In Cloudflare dashboard:
1. Zero Trust → Tunnels → clinivisa-blackwell → Configure
2. Delete the `ocr.clinivisa.com` route row
3. Save

App continues working with local endpoint; public tunnel disabled.

### Stop Tunnel Container

```bash
docker stop cloudflared-clinivisa
docker rm cloudflared-clinivisa

# PaddleOCR service still running on localhost:8091
# Revert app env to local-only:
# PADDLEOCR_API_URL=http://127.0.0.1:8091
```

---

## References

- [BLACKWELL-DEPLOYMENT.md](./BLACKWELL-DEPLOYMENT.md) — Service systemd setup
- [CLOUDFLARE-TUNNEL-SETUP.md](./CLOUDFLARE-TUNNEL-SETUP.md) — Tunnel detailed docs
- [docs/DEPLOYMENT_PROTOCOL.md](../../docs/DEPLOYMENT_PROTOCOL.md) — Full deployment runbook
- [Cloudflare Zero Trust Documentation](https://developers.cloudflare.com/cloudflare-one/)
