#!/usr/bin/env bash

set -euo pipefail

##############################################################################
# PaddleOCR Service — Automated Blackwell Deployment Script
#
# Usage:
#   chmod +x infrastructure/paddleocr/deploy-blackwell.sh
#   ./infrastructure/paddleocr/deploy-blackwell.sh [--force] [--skip-build]
#
# Options:
#   --force        Skip confirmation prompts
#   --skip-build   Don't rebuild Docker image (use existing)
#   --workers N    Uvicorn worker count (default: 2)
##############################################################################

FORCE=false
SKIP_BUILD=false
WORKERS=2
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
SERVICE_NAME="paddleocr-helix"
SERVICE_FILE="/etc/systemd/system/${SERVICE_NAME}.service"
IMAGE_NAME="helix-paddleocr"
IMAGE_TAG="latest"
PORT=8091

##############################################################################
# Utilities
##############################################################################

log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $*" >&2
}

error() {
    echo "[ERROR] $*" >&2
    exit 1
}

confirm() {
    local prompt="$1"
    if [[ "$FORCE" == "true" ]]; then
        log "$prompt (auto-confirmed via --force)"
        return 0
    fi
    
    read -p "$prompt (y/N) " -r
    [[ "$REPLY" =~ ^[Yy]$ ]]
}

##############################################################################
# Parse Arguments
##############################################################################

while [[ $# -gt 0 ]]; do
    case "$1" in
        --force)
            FORCE=true
            shift
            ;;
        --skip-build)
            SKIP_BUILD=true
            shift
            ;;
        --workers)
            WORKERS="${2:?--workers requires a value}"
            shift 2
            ;;
        *)
            error "Unknown option: $1"
            ;;
    esac
done

##############################################################################
# Preflight Checks
##############################################################################

log "=== Preflight Checks ==="

if [[ $EUID -ne 0 ]]; then
    error "This script must be run as root (use sudo)"
fi

if ! command -v docker &> /dev/null; then
    error "Docker is not installed or not in PATH"
fi

if ! docker ps &> /dev/null; then
    error "Docker daemon is not running (try: sudo systemctl start docker)"
fi

if ! command -v systemctl &> /dev/null; then
    error "systemd is not available on this system"
fi

log "✓ Docker is running"
log "✓ systemd is available"

##############################################################################
# Repository Validation
##############################################################################

if [[ ! -f "$REPO_ROOT/infrastructure/paddleocr/Dockerfile" ]]; then
    error "Dockerfile not found at $REPO_ROOT/infrastructure/paddleocr/Dockerfile"
fi

if [[ ! -f "$REPO_ROOT/scripts/extract_vision.py" ]]; then
    error "extract_vision.py not found at $REPO_ROOT/scripts/extract_vision.py"
fi

log "✓ Repository structure validated"

##############################################################################
# Build Docker Image
##############################################################################

if [[ "$SKIP_BUILD" == "true" ]]; then
    log "Skipping Docker image build (--skip-build)"
    if ! docker image inspect "$IMAGE_NAME:$IMAGE_TAG" &> /dev/null; then
        error "Image $IMAGE_NAME:$IMAGE_TAG not found and --skip-build was passed"
    fi
else
    log "=== Building Docker Image ==="
    log "This may take 5–15 minutes on first build..."
    
    if ! docker build \
        -f "$REPO_ROOT/infrastructure/paddleocr/Dockerfile" \
        -t "$IMAGE_NAME:$IMAGE_TAG" \
        "$REPO_ROOT"; then
        error "Docker build failed"
    fi
    
    log "✓ Docker image built successfully: $IMAGE_NAME:$IMAGE_TAG"
fi

##############################################################################
# Create Systemd Service File
##############################################################################

log "=== Creating Systemd Service ==="

SYSTEMD_CONTENT="[Unit]
Description=Helix PaddleOCR Remote Service
After=docker.service
Requires=docker.service
Documentation=file://${REPO_ROOT}/infrastructure/paddleocr/BLACKWELL-DEPLOYMENT.md

[Service]
Type=exec
ExecStart=/usr/bin/docker run \\
  --rm \\
  --name ${SERVICE_NAME} \\
  -p ${PORT}:${PORT} \\
  -e PYTHONUNBUFFERED=1 \\
  ${IMAGE_NAME}:${IMAGE_TAG}

Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal

# Resource limits
MemoryLimit=4G
CPUQuota=80%

# Security
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/tmp

[Install]
WantedBy=multi-user.target
"

cat > "$SERVICE_FILE" <<< "$SYSTEMD_CONTENT"
log "✓ Systemd service file created: $SERVICE_FILE"

##############################################################################
# Register and Start Service
##############################################################################

log "=== Registering Service ==="

systemctl daemon-reload
log "✓ Daemon configuration reloaded"

systemctl enable "$SERVICE_NAME"
log "✓ Service enabled on boot"

# Stop any existing instance
if systemctl is-active --quiet "$SERVICE_NAME"; then
    log "Stopping existing service instance..."
    systemctl stop "$SERVICE_NAME"
    sleep 2
fi

log "=== Starting Service ==="
systemctl start "$SERVICE_NAME"
log "✓ Service started"

# Wait for container to be ready
log "Waiting for service to be ready..."
for i in {1..30}; do
    if curl -sf http://127.0.0.1:${PORT}/health > /dev/null 2>&1; then
        log "✓ Service is healthy!"
        break
    fi
    if [[ $i -eq 30 ]]; then
        error "Service did not become healthy within 30 seconds"
    fi
    sleep 1
done

##############################################################################
# Verification
##############################################################################

log "=== Verification ==="

# Status
systemctl status "$SERVICE_NAME" --no-pager
log ""

# Health check
HEALTH_RESPONSE=$(curl -s http://127.0.0.1:${PORT}/health)
log "Health check response: $HEALTH_RESPONSE"

# Service info
log ""
log "=== Service Information ==="
log "Service name: $SERVICE_NAME"
log "Service file: $SERVICE_FILE"
log "Docker image: $IMAGE_NAME:$IMAGE_TAG"
log "Listen port: $PORT"
log "Repository root: $REPO_ROOT"
log ""

# Display endpoint info
log "=== Available Endpoints ==="
log "Health: GET http://127.0.0.1:${PORT}/health"
log "Extract: POST http://127.0.0.1:${PORT}/extract/v1/extract"
log "Classify: POST http://127.0.0.1:${PORT}/extract/v1/classify"
log ""

##############################################################################
# Usage Instructions
##############################################################################

log "=== Next Steps ==="
log ""
log "1. Verify service is running:"
log "   sudo systemctl status $SERVICE_NAME"
log ""
log "2. View logs:"
log "   sudo journalctl -u $SERVICE_NAME -f"
log ""
log "3. Test with a sample PDF:"
log "   curl -X POST -F 'file=@sample.pdf' http://127.0.0.1:${PORT}/extract/v1/extract"
log ""
log "4. Configure Helix app to use the service:"
log "   export PADDLEOCR_API_URL=http://127.0.0.1:${PORT}"
log ""
log "5. For remote access (from another host):"
log "   export PADDLEOCR_API_URL=http://$(hostname -I | awk '{print $1}'):${PORT}"
log ""
log "See $REPO_ROOT/infrastructure/paddleocr/BLACKWELL-DEPLOYMENT.md for details."
log ""

log "=== Deployment Complete ==="
