#!/bin/bash
# -----------------------------------------------------------------------------
# Ollama Optimization for NVIDIA DGX Spark (Grace-Blackwell)
# -----------------------------------------------------------------------------
# Host: 100.102.193.58
# Architecture: Grace (CPU) + Blackwell (GPU) with 128GB Unified Memory
# -----------------------------------------------------------------------------

set -e

echo "🚀 Optimizing Ollama for Grace-Blackwell (GB200) Unified Memory..."

# 1. Verify Environment
if ! command -v nvidia-smi &> /dev/null; then
    echo "❌ Error: nvidia-smi not found. Ensure NVIDIA drivers are installed."
    exit 1
fi

echo "📊 Checking GPU Status..."
nvidia-smi -L

# 2. Check for MIG Partitions (Should be None)
MIG_STATUS=$(nvidia-smi -L | grep -i "MIG" | wc -l)
if [ "$MIG_STATUS" -ne 0 ]; then
    echo "⚠️  MIG Partitions detected. Disabling MIG for full 128GB unified pool access..."
    # Replace index 0 if multiple GPUs
    sudo nvidia-smi -i 0 -mig 0
fi

# 3. Configure Docker/Service Environment Variables
# These flags ensure Ollama uses Blackwell (12.0+) and unified memory correctly.
cat <<EOF > ollama.env
# Hardware Architecture
OLLAMA_CUDA_ARCH=12.0
NVIDIA_VISIBLE_DEVICES=all
NVIDIA_DRIVER_CAPABILITIES=compute,utility,video

# Performance & Memory Tuning
OLLAMA_KEEP_ALIVE=-1
OLLAMA_FLASH_ATTENTION=1
OLLAMA_NUM_PARALLEL=4
OLLAMA_MAX_LOADED_MODELS=2

# Networking
OLLAMA_HOST=0.0.0.0:11434
EOF

echo "✅ Optimization Environment File Created: ollama.env"

# 4. Restart Ollama with new configuration
if [ -f "docker-compose.yml" ]; then
    echo "🐳 Restarting Ollama via Docker Compose..."
    docker-compose down
    docker-compose up -d
else
    echo "🖥️ Restarting Ollama native service (if applicable)..."
    sudo systemctl restart ollama || echo "Note: systemctl restart failed (service might not be installed as native)."
fi

# 5. Final Verification
echo "⌛ Waiting for Ollama to initialize..."
sleep 5
ollama list
ollama ps

echo "--------------------------------------------------------"
echo "✅ Optimization Complete. Please verify throughput on host."
echo "--------------------------------------------------------"
