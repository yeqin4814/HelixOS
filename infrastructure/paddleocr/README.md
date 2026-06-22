# PaddleOCR Remote Service

FastAPI service exposing PaddleOCR text extraction and section classification over HTTP.

## Endpoints

- `GET /health` — Service health check
- `POST /extract/v1/extract` — OCR text extraction (multipart `file`)
- `POST /extract/v1/classify` — Section classification (multipart `file`, optional `query`)

Responses mirror `scripts/extract_vision.py` JSON contracts.

## Quick Start (Local Development)

From repo root:

```bash
docker compose -f infrastructure/paddleocr/docker-compose.yml up -d --build
```

Health check:

```bash
curl -sS http://localhost:8091/health
```

## Production Deployment (Blackwell)

For production deployment as a persistent systemd service on Blackwell:

```bash
chmod +x infrastructure/paddleocr/deploy-blackwell.sh
sudo ./infrastructure/paddleocr/deploy-blackwell.sh --force
```

This will:
1. Build the Docker image
2. Create a systemd service file
3. Register and start the service
4. Verify health and provide endpoint information

**Full documentation:** See [BLACKWELL-DEPLOYMENT.md](./BLACKWELL-DEPLOYMENT.md)

### Manual Verification

```bash
sudo systemctl status paddleocr-helix
sudo journalctl -u paddleocr-helix -f
curl http://127.0.0.1:8091/health
```

## App Integration

Set this env var for the Next.js app:

```bash
# Local development
PADDLEOCR_API_URL=http://localhost:8091

# Production (Blackwell)
PADDLEOCR_API_URL=http://127.0.0.1:8091
# or for remote calls:
PADDLEOCR_API_URL=http://<blackwell-ip>:8091
```

### Extraction Flow (`app/api/protocol/upload/route.ts`)

1. Try Docling remote first (`DOCLING_API_URL`).
2. If Docling fails and input is PDF, try remote PaddleOCR (`PADDLEOCR_API_URL`).
3. If remote PaddleOCR fails, fall back to local Python bridge.
4. If `PADDLEOCR_PROTOCOL_CLASSIFY_ENABLED=true`, optional section classification uses remote service when available.

## Public Endpoint via Cloudflare Tunnel

Expose PaddleOCR to the internet via `ocr.clinivisa.com` through Cloudflare Zero Trust (no direct IP exposure, automatic TLS termination at edge).

### Setup

```bash
chmod +x infrastructure/paddleocr/setup-cloudflare-tunnel.sh

# Set your tunnel token (from Cloudflare Zero Trust dashboard)
export CLOUDFLARE_TUNNEL_TOKEN="<your-tunnel-token>"

# Deploy cloudflared container
./infrastructure/paddleocr/setup-cloudflare-tunnel.sh
```

Then configure routes in [Cloudflare Dashboard](https://dash.cloudflare.com/?to=/:account/networks/tunnels):
- Add route: `ocr.clinivisa.com` → `http://localhost:8091`

Once configured, update `.env.production.local`:
```bash
# Use public tunnel for remote extraction
PADDLEOCR_API_URL=https://ocr.clinivisa.com
```

**Full documentation:** See [CLOUDFLARE-TUNNEL-SETUP.md](./CLOUDFLARE-TUNNEL-SETUP.md)

## Configuration

See [.env.example](./.env.example) for environment variables and deployment scenarios.

## Files

- **service.py** — FastAPI application with endpoints
- **Dockerfile** — Multi-stage build with PaddleOCR + dependencies
- **docker-compose.yml** — Local development orchestration
- **docker-compose.cloudflared.yml** — Cloudflare tunnel container
- **deploy-blackwell.sh** — Automated Blackwell deployment script
- **setup-cloudflare-tunnel.sh** — Automated tunnel deployment script
- **BLACKWELL-DEPLOYMENT.md** — Complete production deployment guide
- **CLOUDFLARE-TUNNEL-SETUP.md** — Public endpoint via Cloudflare tunnel
- **requirements.txt** — Python dependencies
- **.env.example** — Environment configuration templates
