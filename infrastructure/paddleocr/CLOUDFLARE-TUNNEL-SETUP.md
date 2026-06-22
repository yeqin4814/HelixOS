# PaddleOCR Cloudflare Tunnel Setup

Expose PaddleOCR service via `ocr.clinivisa.com` through Cloudflare Tunnel (Zero Trust ingress, no direct IP exposure).

## Architecture

```
Public HTTP Request
    ↓
ocr.clinivisa.com (Cloudflare Edge)
    ↓ (CFTLS: TLS encrypted tunnel)
cloudflared on Blackwell (127.0.0.1:8091)
    ↓
paddleocr-helix systemd service (port 8091)
```

**Benefits:**
- Zero-trust security: no inbound firewall rules needed
- Automatic TLS termination at Cloudflare edge
- Rate limiting, DDoS protection at edge
- Same tunnel can serve multiple origins (helix app on :8085, paddleocr on :8091)

## Prerequisites

- Blackwell host with `cloudflared` CLI installed
- Cloudflare domain: `clinivisa.com` configured in Cloudflare dashboard
- Active Cloudflare Tunnel token (`CLOUDFLARE_TUNNEL_TOKEN` env var)
- PaddleOCR service running on `localhost:8091` (systemd service `paddleocr-helix`)

## Step 1: Verify/Create Cloudflare Tunnel (Cloudflare Dashboard)

**One-time setup** (if not already done):

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Go to **Zero Trust** → **Networks** → **Tunnels**
3. Click **Create a tunnel**
   - Connector: **cloudflared**
   - Name: `clinivisa-blackwell` (or existing tunnel if reusing)
   - Copy the **Tunnel Token** (secret) — this becomes `CLOUDFLARE_TUNNEL_TOKEN` env var

**Do NOT use credentials-file mode** (`.json` file at `~/.cloudflared/`). Always use **token mode** via environment variable to avoid stale secrets.

## Step 2: Configure Tunnel Routes (Cloudflare Dashboard)

Once tunnel is created, configure the public routes:

### Route 1: Main App
| Field | Value |
|-------|-------|
| **Subdomain** | `helixos` |
| **Domain** | `clinivisa.com` |
| **Type** | HTTP |
| **URL** | `http://localhost:8085` |

### Route 2: PaddleOCR (New)
| Field | Value |
|-------|-------|
| **Subdomain** | `ocr` |
| **Domain** | `clinivisa.com` |
| **Type** | HTTP |
| **URL** | `http://localhost:8091` |

Save both routes. Routes take effect immediately.

## Step 3: Deploy Cloudflared on Blackwell

### Option A: Standalone Container (Recommended)

**Create `/home/qin/docker-compose.cloudflared.yml`:**

```yaml
version: '3.8'

services:
  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: cloudflared-clinivisa
    network_mode: host
    restart: always
    user: "1000:1000"
    environment:
      - TUNNEL_TOKEN=${CLOUDFLARE_TUNNEL_TOKEN:?Set CLOUDFLARE_TUNNEL_TOKEN before starting cloudflared}
    command: tunnel --no-autoupdate run
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

**Deploy:**

```bash
# Store token securely (do NOT commit to git)
export CLOUDFLARE_TUNNEL_TOKEN="<paste-token-from-dashboard>"

# Verify app services are running
curl -s http://localhost:8085 > /dev/null && echo "Helix app: OK" || echo "Helix app: DOWN"
curl -s http://localhost:8091/health > /dev/null && echo "PaddleOCR: OK" || echo "PaddleOCR: DOWN"

# Start tunnel
cd /home/qin
docker compose -f docker-compose.cloudflared.yml up -d
```

### Option B: Integrated into Existing Docker Compose

Add to `docker-compose.blackwell.yml`:

```yaml
  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: cloudflared-clinivisa
    network_mode: host
    restart: always
    user: "1000:1000"
    environment:
      - TUNNEL_TOKEN=${CLOUDFLARE_TUNNEL_TOKEN:?Set CLOUDFLARE_TUNNEL_TOKEN before starting cloudflared}
    command: tunnel --no-autoupdate run
    depends_on:
      - app
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

Then start:
```bash
export CLOUDFLARE_TUNNEL_TOKEN="<token>"
docker compose -f docker-compose.blackwell.yml up -d
```

## Step 4: Verify Tunnel Health

### Check Local Origin Services
```bash
# Helix app
curl -v http://localhost:8085
# Expected: 200 OK with HTML

# PaddleOCR
curl -v http://localhost:8091/health
# Expected: 200 OK with {"status":"ok"}
```

### Check Tunnel Container
```bash
# Is cloudflared running?
docker ps | grep cloudflared

# Is tunnel connected?
docker logs cloudflared-clinivisa | tail -20
# Expected lines: "Registered tunnel connection"
```

### Test Public URLs

```bash
# Main app
curl -v https://helixos.clinivisa.com

# PaddleOCR health
curl -v https://ocr.clinivisa.com/health
# Expected: 200 OK with {"status":"ok"}

# PaddleOCR extraction
curl -X POST https://ocr.clinivisa.com/extract/v1/extract \
  -F "file=@test.pdf" \
  -v
```

### Troubleshooting: 502 Bad Gateway

If public routes return 502 (even while local origins return 200):

1. **Check tunnel status in dashboard:**
   - Zero Trust → Networks → Tunnels → `clinivisa-blackwell`
   - Should show "Connected" with timestamp

2. **Verify origin reachability from tunnel container:**
   ```bash
   docker exec cloudflared-clinivisa curl -v http://localhost:8091/health
   ```

3. **Verify token is fresh:**
   ```bash
   # In dashboard: Tunnels → clinivisa-blackwell → Connectors
   # Click the listed connector — if it shows "1 active connection", token is valid
   ```

4. **Common mistake: DNS not pointing to tunnel**
   - In Cloudflare DNS records, ensure `ocr.clinivisa.com` has a CNAME or A record (Cloudflare should auto-create when route is saved)
   - Manually verify: `nslookup ocr.clinivisa.com` should resolve

5. **Restart tunnel:**
   ```bash
   docker restart cloudflared-clinivisa
   # Wait 10s for reconnect
   curl -v https://ocr.clinivisa.com/health
   ```

## Step 5: Integrate with Helix App

Update `.env.production.local` on Blackwell:

```bash
# Remote OCR extraction via Cloudflare Tunnel (public)
PADDLEOCR_API_URL=https://ocr.clinivisa.com

# Or for local testing (same host, no tunnel latency)
# PADDLEOCR_API_URL=http://127.0.0.1:8091

# Enable remote extraction and optional classification
PADDLEOCR_PROTOCOL_EXTRACT_ENABLED=true
PADDLEOCR_PROTOCOL_CLASSIFY_ENABLED=true

# Timeouts (in ms)
PADDLEOCR_EXTRACT_TIMEOUT_MS=30000
PADDLEOCR_CLASSIFY_TIMEOUT_MS=20000

# Fall back to local Python if remote fails
PADDLEOCR_FALLBACK_TO_LOCAL=true
```

Restart app for env vars to take effect:
```bash
docker compose -f docker-compose.blackwell.yml up -d --no-build app
```

## Production Hardening

### 1. Restrict Tunnel Traffic in Firewall (Optional)

If Blackwell has inbound firewall rules, cloudflared does **not** need any inbound ports—it only makes **outbound** HTTPS connections to Cloudflare edge. But do NOT expose port 8091 directly:

```bash
# Bad: do not do this
ufw allow 8091/tcp

# Good: cloudflared handles ingress, port 8091 only reachable from localhost
ufw allow 8085/tcp  # Helix app (optional, if direct access needed)
ufw default deny incoming
```

### 2. Monitor Tunnel Uptime

Add to your monitoring (Prometheus, Datadog, etc.):
```bash
# Health check: public route must respond within 5s
curl -s -m 5 https://ocr.clinivisa.com/health | grep -q '"status":"ok"' && \
  echo "PASS" || echo "FAIL"
```

### 3. Rotate Tunnel Token Periodically

Cloudflare recommends rotating token secrets every 90 days:

1. In Cloudflare dashboard: **Tunnels** → **clinivisa-blackwell** → **Settings** → **Generate token**
2. Update `CLOUDFLARE_TUNNEL_TOKEN` env var on Blackwell (do NOT commit to git)
3. Restart cloudflared:
   ```bash
   docker restart cloudflared-clinivisa
   ```

### 4. Rate Limiting at Edge (Recommended)

In Cloudflare dashboard:
1. Go to **Security** → **Rate limiting**
2. Create rule for `ocr.clinivisa.com/extract/*`:
   - Threshold: `100 requests per 10 seconds` (adjust for your load)
   - Action: **Challenge** (Cloudflare CAPTCHA) or **Block**

## Testing Extraction End-to-End

```bash
# 1. Verify local origin (from Blackwell CLI)
curl -X POST http://localhost:8091/extract/v1/extract \
  -F "file=@/path/to/test.pdf" \
  -w "\nstatus=%{http_code}\n"

# 2. Verify public tunnel (from anywhere)
curl -X POST https://ocr.clinivisa.com/extract/v1/extract \
  -F "file=@/path/to/test.pdf" \
  -w "\nstatus=%{http_code}\n"

# 3. Verify app integration (from anywhere)
curl -F "file=@/path/to/protocol.pdf" \
  https://helixos.clinivisa.com/api/protocol/upload \
  -w "\nstatus=%{http_code}\n"
# Should see: "Remote Paddle extraction successful" in app logs
```

## Rollback / Cleanup

### Disable OCP Route (Keep Helix Running)

In Cloudflare dashboard:
1. **Zero Trust** → **Networks** → **Tunnels** → **clinivisa-blackwell**
2. Remove the `ocr.clinivisa.com → http://localhost:8091` route
3. Save

App continues working; OCR extraction falls back to local Python.

### Stop Tunnel Container

```bash
docker stop cloudflared-clinivisa
docker rm cloudflared-clinivisa
```

PaddleOCR service on :8091 still runs; just not publicly exposed.

## See Also

- [infrastructure/paddleocr/BLACKWELL-DEPLOYMENT.md](./BLACKWELL-DEPLOYMENT.md) — Local systemd service setup
- [infrastructure/paddleocr/deploy-blackwell.sh](./deploy-blackwell.sh) — Automated service deployment
- [docs/DEPLOYMENT_PROTOCOL.md](../../docs/DEPLOYMENT_PROTOCOL.md) — Full deployment runbook (Cloudflare section 3.3)
