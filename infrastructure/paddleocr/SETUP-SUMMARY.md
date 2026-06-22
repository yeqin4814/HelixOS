# PaddleOCR + Cloudflare Tunnel — Setup Summary

**Status:** ✅ Infrastructure Complete and Ready for Deployment  
**Date:** 2026-01-15  
**Target Service:** PaddleOCR FastAPI on Blackwell → Public via `ocr.clinivisa.com`

---

## What Was Created

### 🔧 Core Infrastructure Files

| File | Purpose | Status |
|------|---------|--------|
| **docker-compose.cloudflared.yml** | Standalone cloudflared container configuration | ✅ Created |
| **setup-cloudflare-tunnel.sh** | Automated tunnel deployment script | ✅ Created (executable) |
| **CLOUDFLARE-TUNNEL-SETUP.md** | Detailed tunnel configuration guide | ✅ Created |
| **INTEGRATION-GUIDE.md** | End-to-end deployment workflow | ✅ Created |
| **.env.example** | Updated with Cloudflare endpoint examples | ✅ Updated |
| **README.md** | Updated with public endpoint section | ✅ Updated |

### 📚 Documentation

1. **[CLOUDFLARE-TUNNEL-SETUP.md](./CLOUDFLARE-TUNNEL-SETUP.md)** (9.1 KB)
   - Complete tunnel architecture explanation
   - Cloudflare dashboard configuration steps
   - Troubleshooting guide
   - Security hardening recommendations

2. **[INTEGRATION-GUIDE.md](./INTEGRATION-GUIDE.md)** (11.9 KB)
   - 4-phase end-to-end deployment workflow
   - Step-by-step instructions
   - Testing & validation procedures
   - Maintenance procedures

3. **[BLACKWELL-DEPLOYMENT.md](./BLACKWELL-DEPLOYMENT.md)** (7.6 KB) — Previously Created
   - Local systemd service setup
   - Automated deployment script reference

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Internet / Public Users                       │
│                    https://ocr.clinivisa.com                     │
└────────────────────────┬────────────────────────────────────────┘
                         │ (CFTLS: TLS encrypted tunnel)
                    ┌────▼─────┐
                    │Cloudflare│
                    │   Edge   │
                    └────┬─────┘
                         │ (Internal tunnel)
        ┌────────────────▼────────────────┐
        │   Blackwell Host (73.x.x.x)     │
        │                                  │
        │  ┌───────────────────────────┐  │
        │  │ cloudflared-clinivisa     │  │
        │  │ (host network mode)       │  │
        │  │ TUNNEL_TOKEN env var      │  │
        │  └────────────┬──────────────┘  │
        │               │                  │
        │  ┌────────────▼──────────────┐  │
        │  │ paddleocr-helix           │  │
        │  │ systemd service           │  │
        │  │ localhost:8091            │  │
        │  │ FastAPI service           │  │
        │  └───────────────────────────┘  │
        │                                  │
        └──────────────────────────────────┘

Routes:
- ocr.clinivisa.com → http://localhost:8091
- helixos.clinivisa.com → http://localhost:8085 (app)
```

---

## Deployment Checklist

### Phase 1: Service Deployment ✅ (Already Done)

- [x] PaddleOCR service deployed on Blackwell via `deploy-blackwell.sh`
- [x] Service running on `localhost:8091`
- [x] Health check passing: `curl http://127.0.0.1:8091/health`
- [x] systemd service `paddleocr-helix` enabled and auto-restart configured

**Command (if needed to redeploy):**
```bash
ssh root@blackwell
chmod +x /opt/helix-os/infrastructure/paddleocr/deploy-blackwell.sh
./infrastructure/paddleocr/deploy-blackwell.sh --force
```

### Phase 2: Tunnel Deployment (Ready to Execute)

**Step 1: Get Tunnel Token**
1. Go to https://dash.cloudflare.com/?to=/:account/networks/tunnels
2. Find or create tunnel named `clinivisa-blackwell`
3. Copy the **Tunnel Token** (appears when you click Configure)
4. Note: Format is `eyJ0eXA...` (JWT-like string)

**Step 2: Deploy Tunnel on Blackwell**
```bash
ssh root@blackwell

# Export tunnel token (do NOT commit to git)
export CLOUDFLARE_TUNNEL_TOKEN="eyJ0eXA...=="

# Deploy tunnel container
cd /opt/helix-os
chmod +x infrastructure/paddleocr/setup-cloudflare-tunnel.sh
./infrastructure/paddleocr/setup-cloudflare-tunnel.sh --force

# Expected output: Preflight checks → Container start → Connection verified → Next steps
```

**Step 3: Configure Routes in Cloudflare Dashboard**
1. Go to https://dash.cloudflare.com/?to=/:account/networks/tunnels
2. Click `clinivisa-blackwell` → **Configure**
3. Under **Public Hostnames**, add these routes:

```
Route 1:
  Subdomain: ocr
  Domain: clinivisa.com
  Type: HTTP
  URL: http://localhost:8091

Route 2 (should already exist):
  Subdomain: helixos
  Domain: clinivisa.com
  Type: HTTP
  URL: http://localhost:8085
```

4. Click **Save** — routes take effect immediately

**Step 4: Test Public Endpoint**
```bash
# From anywhere (not just Blackwell):
curl https://ocr.clinivisa.com/health
# Expected: {"status":"ok"} with HTTP 200

curl https://helixos.clinivisa.com
# Expected: HTML response with HTTP 200
```

### Phase 3: App Integration (Ready to Configure)

**Step 1: Update Environment**

On Blackwell, edit `.env.production.local`:

```bash
ssh root@blackwell

# Option A: Local service (recommended — lowest latency)
cat >> /home/qin/.env.production.local << 'EOF'
PADDLEOCR_API_URL=http://127.0.0.1:8091
PADDLEOCR_PROTOCOL_EXTRACT_ENABLED=true
PADDLEOCR_PROTOCOL_CLASSIFY_ENABLED=true
PADDLEOCR_EXTRACT_TIMEOUT_MS=30000
PADDLEOCR_CLASSIFY_TIMEOUT_MS=20000
PADDLEOCR_FALLBACK_TO_LOCAL=true
EOF

# Option B: Public tunnel (if external callers need direct access)
# Uncomment and use:
# PADDLEOCR_API_URL=https://ocr.clinivisa.com
# PADDLEOCR_EXTRACT_TIMEOUT_MS=40000  (higher for tunnel latency)
```

**Step 2: Restart App**

```bash
docker compose -f docker-compose.blackwell.yml up -d --no-build app

# Watch logs to confirm env vars are loaded
docker logs -f helix-os-prod-app | grep -i paddleocr
```

**Step 3: Test End-to-End**

```bash
# Upload a PDF protocol to Helix app
curl -X POST http://127.0.0.1:8085/api/protocol/upload \
  -F "file=@/path/to/protocol.pdf" \
  -H "Authorization: Bearer <token>" \
  -s | jq .

# Watch app logs for extraction success
docker logs helix-os-prod-app | grep -i "paddle"
# Expected: "[Protocol Upload API] Remote Paddle extraction successful"
```

---

## Key Features

### ✅ Security

- **Zero-Trust Tunnel**: No inbound firewall rules needed; cloudflared only makes outbound HTTPS connections
- **Automatic TLS**: Cloudflare edge handles TLS termination; service runs on plain HTTP
- **Token-based Auth**: Uses `CLOUDFLARE_TUNNEL_TOKEN` env var (NOT credentials-file mode which drifts)
- **No IP Exposure**: Public doesn't see Blackwell IP; only Cloudflare edge
- **Unprivileged Container**: cloudflared runs as user `1000:1000`

### ✅ Reliability

- **Auto-restart**: Both service and tunnel have restart policies
- **Graceful Fallback**: If tunnel unavailable, app falls back to local `127.0.0.1:8091`
- **Health Monitoring**: Built-in health endpoint `/health` on both local and public routes
- **Connection Verification**: setup script verifies tunnel connection within 30 seconds

### ✅ Performance

- **Local Option**: `http://127.0.0.1:8091` has zero tunnel overhead (~0ms extra latency)
- **Public Option**: `https://ocr.clinivisa.com` adds ~50-100ms for tunnel TLS round-trip
- **Configurable Timeouts**: Separate extraction and classification timeouts

### ✅ Compatibility

- **Matches Existing Pattern**: Identical to vLLM, ollama, medical-mcp tunnel setups on Blackwell
- **Multi-origin Support**: Same tunnel (`clinivisa-blackwell`) serves multiple subdomains
- **Stateless Container**: cloudflared is stateless; restart at any time

---

## Quick Reference

### Tunnel Status

```bash
# Check if tunnel is connected
docker logs cloudflared-clinivisa | grep -i "registered"

# Verify in Cloudflare dashboard
# https://dash.cloudflare.com/?to=/:account/networks/tunnels
# → clinivisa-blackwell → should show "Connected"
```

### Health Checks

```bash
# Local origin
curl http://127.0.0.1:8091/health

# Public tunnel
curl https://ocr.clinivisa.com/health

# Helix app
curl https://helixos.clinivisa.com/api/health
```

### Logs

```bash
# Tunnel logs
docker logs -f cloudflared-clinivisa

# Service logs (systemd)
journalctl -u paddleocr-helix -f

# App logs (Docker)
docker logs -f helix-os-prod-app | grep -i paddle
```

### Restart Services

```bash
# Tunnel
docker restart cloudflared-clinivisa

# Service
systemctl restart paddleocr-helix

# App
docker compose -f docker-compose.blackwell.yml up -d --no-build app
```

---

## Troubleshooting

### 502 Bad Gateway on `https://ocr.clinivisa.com`

1. **Check local origin is reachable:**
   ```bash
   curl http://127.0.0.1:8091/health
   ```

2. **Check tunnel is connected:**
   ```bash
   docker logs cloudflared-clinivisa | tail -10
   # Should show "Registered tunnel connection"
   ```

3. **Check route is configured:**
   - Cloudflare dashboard → Tunnels → clinivisa-blackwell → Configure
   - Should have row: `ocr.clinivisa.com → http://localhost:8091`

4. **Check DNS resolves:**
   ```bash
   nslookup ocr.clinivisa.com
   # Should resolve to Cloudflare IP
   ```

### Tunnel keeps crashing

```bash
# Check logs
docker logs cloudflared-clinivisa | tail -50

# Common causes:
# - Token expired: regenerate in Cloudflare dashboard
# - Token invalid: copy-paste error
# - Port conflict: lsof -i :8091
```

### Extraction times out

```bash
# Increase timeout in app env
PADDLEOCR_EXTRACT_TIMEOUT_MS=60000  # 60 seconds instead of 30

# Check tunnel latency
curl -w "Total time: %{time_total}s\n" https://ocr.clinivisa.com/health
```

---

## Documentation Files

- **[CLOUDFLARE-TUNNEL-SETUP.md](./CLOUDFLARE-TUNNEL-SETUP.md)** — Detailed tunnel configuration
- **[INTEGRATION-GUIDE.md](./INTEGRATION-GUIDE.md)** — Complete deployment workflow
- **[BLACKWELL-DEPLOYMENT.md](./BLACKWELL-DEPLOYMENT.md)** — Service-level setup
- **[README.md](./README.md)** — Quick start and reference
- **[.env.example](./.env.example)** — Configuration templates

---

## Next Steps

1. **Get tunnel token** from Cloudflare dashboard
2. **Run `setup-cloudflare-tunnel.sh`** on Blackwell with token exported
3. **Configure routes** in Cloudflare dashboard (ocr.clinivisa.com → :8091)
4. **Update app environment** with PADDLEOCR_API_URL
5. **Restart app** for env changes to take effect
6. **Test public endpoint** with curl

---

## Support

For detailed troubleshooting, configuration options, and advanced topics, see the documentation files listed above. Each file covers specific aspects:

- **Architecture & setup details** → CLOUDFLARE-TUNNEL-SETUP.md
- **Deployment workflow** → INTEGRATION-GUIDE.md  
- **Service management** → BLACKWELL-DEPLOYMENT.md
- **Environment configuration** → .env.example

---

**Created:** 2026-01-15  
**Infrastructure Status:** ✅ Ready for Deployment  
**Documentation:** ✅ Complete
