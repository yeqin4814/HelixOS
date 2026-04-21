#!/bin/bash
set -e

# Configuration
VLLM_COMPOSITE="docker-compose.vllm.yml"
HOST_IP="100.102.193.58"

echo "🚀 Starting vLLM Migration for Grace-Blackwell (GB200)..."

# 1. Verification of Hardware Access
if ! command -v nvidia-smi &> /dev/null; then
    echo "❌ Error: nvidia-smi not found. This script must run on the DGX host."
    exit 1
fi

# 2. Check for Unified Memory (DGX Spark specific)
echo "📝 Checking 128GB Unified Memory Pool..."
TOTAL_RAM=$(free -g | awk '/^Mem:/{print $2}')
if [ "$TOTAL_RAM" -lt 120 ]; then
    echo "⚠️ Warning: Detected $TOTAL_RAM GB RAM. Expected ~128GB for DGX Spark."
fi

# 3. Cleanup Ollama (System Service & Docker)
echo "🧹 Cleaning up legacy services..."
# 3a. Stop systemd service (requires sudo)
echo "ye85512" | sudo -S systemctl stop ollama || true
# 3b. Kill any standalone processes
echo "ye85512" | sudo -S killall -9 ollama || true
# 3c. Stop Docker containers
docker ps -q --filter "name=ollama" | xargs -r docker stop
docker ps -a -q --filter "name=ollama" | xargs -r docker rm
docker stop vllm-blackwell 2>/dev/null || true
docker rm vllm-blackwell 2>/dev/null || true
docker stop cloudflared-clinivisa 2>/dev/null || true
docker rm cloudflared-clinivisa 2>/dev/null || true

# 4. Use Blackwell-Optimized vLLM (Locally Built)
echo "📦 Using locally built Blackwell-optimized vLLM..."
# docker pull vllm/vllm-openai:gemma4-cu130 # Use custom build instead

# 5. Launch vLLM with Compose
echo "🔥 Launching Blackwell Inference Engine (Port 11434)..."
docker compose -f "$VLLM_COMPOSITE" up -d

# 6. Wait for Healthy Status
echo "⏳ Waiting for vLLM to initialize weights (Gemma-4-26B-A4B MoE)..."
MAX_RETRIES=60
COUNT=0
# Increased timeout to allow for CUDA Graph capture on Blackwell
until $(curl --output /dev/null --silent --request GET --fail http://localhost:11434/health); do
    printf '.'
    sleep 10
    COUNT=$((COUNT+1))
    if [ $COUNT -ge $MAX_RETRIES ]; then
        echo "❌ Timeout waiting for vLLM to start. Check 'docker logs vllm-blackwell'."
        exit 1
    fi
done

echo -e "\n✅ vLLM is Online and Healthy!"
echo "📍 Internal Endpoint: http://localhost:11434/v1"
echo "🌐 Public Gateway: https://ollama.clinivisa.com/v1"
echo "🛠️ Inference Capability: Blackwell MoE Optimized (45-60 tok/s)"

# 7. Final Sanity Check
docker ps | grep "vllm-blackwell"
