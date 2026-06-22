# Cloudflare Tunnel Deployment Checklist

## Pre-Deployment (15 minutes)

- [ ] Get Cloudflare tunnel token
  - Visit: https://dash.cloudflare.com/?to=/:account/networks/tunnels
  - Find: `clinivisa-blackwell` tunnel
  - Click: **Configure** → **Connectors** → Copy **Install connector token**
  - Format: `eyJ0eXA...` (JWT-like string, ~500 characters)
  - **DO NOT COMMIT TO GIT** — Store securely

- [ ] Verify PaddleOCR service is running
  ```bash
  ssh root@blackwell
  curl http://127.0.0.1:8091/health
  # Expected: {"status":"ok"} with HTTP 200
  ```

- [ ] Verify Helix app is running
  ```bash
  curl http://127.0.0.1:8085
  # Expected: HTTP 200 with HTML
  ```

## Deployment (10 minutes)

- [ ] Export tunnel token on Blackwell
  ```bash
  export CLOUDFLARE_TUNNEL_TOKEN="<paste-full-token>"
  ```

- [ ] Run tunnel deployment script
  ```bash
  cd /opt/helix-os
  ./infrastructure/paddleocr/setup-cloudflare-tunnel.sh --force
  # Expected: Preflight checks pass → Container starts → Tunnel connects
  ```

- [ ] Verify tunnel is connected
  ```bash
  docker logs cloudflared-clinivisa | grep -i "registered"
  # Expected: "Registered tunnel connection"
  ```

- [ ] Verify tunnel shows as "Connected" in dashboard
  - Visit: https://dash.cloudflare.com/?to=/:account/networks/tunnels
  - Find: `clinivisa-blackwell` tunnel
  - Status should show: **Connected** (with timestamp)

## Configuration (5 minutes)

- [ ] Add tunnel routes in Cloudflare Dashboard
  - Go to: **Zero Trust** → **Networks** → **Tunnels** → **clinivisa-blackwell** → **Configure**
  - Click: **Add a public hostname**
  - **Route 2 (NEW — add if not present):**
    ```
    Subdomain: ocr
    Domain: clinivisa.com
    Type: HTTP
    URL: http://localhost:8091
    ```
  - **Route 1 (should already exist):**
    ```
    Subdomain: helixos
    Domain: clinivisa.com
    Type: HTTP
    URL: http://localhost:8085
    ```
  - Click: **Save** (routes take effect immediately)

- [ ] Verify public routes are accessible
  ```bash
  curl -I https://ocr.clinivisa.com/health
  # Expected: HTTP 200 OK
  
  curl -I https://helixos.clinivisa.com
  # Expected: HTTP 200 OK
  ```

## App Integration (5 minutes)

- [ ] Update app environment on Blackwell
  ```bash
  ssh root@blackwell
  cat >> /home/qin/.env.production.local << 'EOF'
  PADDLEOCR_API_URL=http://127.0.0.1:8091
  PADDLEOCR_PROTOCOL_EXTRACT_ENABLED=true
  PADDLEOCR_PROTOCOL_CLASSIFY_ENABLED=true
  PADDLEOCR_EXTRACT_TIMEOUT_MS=30000
  PADDLEOCR_CLASSIFY_TIMEOUT_MS=20000
  PADDLEOCR_FALLBACK_TO_LOCAL=true
  EOF
  ```

- [ ] Restart app (env vars are read at request time)
  ```bash
  docker compose -f docker-compose.blackwell.yml up -d --no-build app
  ```

- [ ] Verify app restarted and env vars loaded
  ```bash
  docker logs helix-os-prod-app | head -20 | grep -i paddleocr
  # Should see environment variable output
  ```

## Validation (10 minutes)

- [ ] Test local extraction (baseline)
  ```bash
  curl -X POST http://127.0.0.1:8091/extract/v1/extract \
    -F "file=@/tmp/test.pdf" \
    -s | jq .
  # Expected: JSON with "text", "method": "paddleocr", "confidence"
  ```

- [ ] Test public tunnel extraction
  ```bash
  curl -X POST https://ocr.clinivisa.com/extract/v1/extract \
    -F "file=@/tmp/test.pdf" \
    -s | jq .
  # Expected: Same response as local (within ~100ms)
  ```

- [ ] Test app integration (if you have a test protocol PDF)
  ```bash
  curl -X POST http://127.0.0.1:8085/api/protocol/upload \
    -F "file=@/path/to/protocol.pdf" \
    -H "Authorization: Bearer <token>" \
    -s | jq .
  ```

- [ ] Watch app logs for extraction success
  ```bash
  docker logs helix-os-prod-app | grep -i "paddle"
  # Expected: "[Protocol Upload API] Remote Paddle extraction successful"
  ```

## Post-Deployment (Ongoing)

- [ ] Monitor tunnel health
  ```bash
  # Weekly: Verify tunnel is still connected
  docker logs cloudflared-clinivisa | tail -5 | grep -i "error\|connected"
  
  # Test public endpoint still works
  curl https://ocr.clinivisa.com/health
  ```

- [ ] Monitor service health
  ```bash
  # Daily: Verify service is running
  systemctl status paddleocr-helix
  curl http://127.0.0.1:8091/health
  ```

- [ ] Set up monitoring/alerting
  ```bash
  # Option 1: Manual health check (cron job every 5 min)
  # curl -s -m 5 https://ocr.clinivisa.com/health | grep -q '"status":"ok"' || alert
  
  # Option 2: Datadog/Prometheus monitoring
  # Add endpoint to monitoring dashboard
  ```

- [ ] Rotate tunnel token (every 90 days)
  ```bash
  # 1. In Cloudflare dashboard:
  #    Tunnels → clinivisa-blackwell → Settings → Generate Token
  # 2. Update on Blackwell:
  #    export CLOUDFLARE_TUNNEL_TOKEN="<new-token>"
  # 3. Restart tunnel:
  #    docker restart cloudflared-clinivisa
  ```

## Rollback (if needed)

- [ ] Disable public route (keep local service)
  - Cloudflare dashboard → Tunnels → clinivisa-blackwell → Configure
  - Delete `ocr.clinivisa.com` route row
  - Save
  - App automatically falls back to `http://127.0.0.1:8091`

- [ ] Stop tunnel (if needed)
  ```bash
  docker stop cloudflared-clinivisa
  docker rm cloudflared-clinivisa
  # Service still running on localhost:8091
  ```

---

## Status

**Overall Setup Time:** ~40-45 minutes  
**Complexity:** Medium (multi-step, but all steps automated/documented)  
**Risk Level:** Low (can roll back at any step)  
**User Interaction Required:** 
- [ ] Copy tunnel token (Cloudflare dashboard)
- [ ] Run `setup-cloudflare-tunnel.sh` (one command)
- [ ] Configure routes (Cloudflare dashboard UI)
- [ ] Update app env (one file edit)

---

## Support

- **Tunnel issues?** See [CLOUDFLARE-TUNNEL-SETUP.md](./CLOUDFLARE-TUNNEL-SETUP.md#troubleshooting)
- **Full workflow?** See [INTEGRATION-GUIDE.md](./INTEGRATION-GUIDE.md)
- **Service issues?** See [BLACKWELL-DEPLOYMENT.md](./BLACKWELL-DEPLOYMENT.md#troubleshooting)
- **Environment config?** See [.env.example](./.env.example)

---

**Last Updated:** 2026-01-15  
**Automation Level:** 90% (cloudflared setup is fully automated)
