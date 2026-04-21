#!/bin/bash
# scripts/blackwell/deploy-turboquant.sh
# Optimized for Blackwell (sm_121)

set -e

CONTAINER_NAME="llama-cpp-turboquant-31b"
MODEL_REPO="LilaRest/gemma-4-31B-it-NVFP4-turbo"
MODEL_FILE="gemma-4-31B-it-NVFP4-turbo.gguf" # NVFP4 optimized for sm_121
PORT=8080

echo "🚀 Starting TurboQuant Sidecar Deployment on Blackwell..."

# 1. Stop existing sidecar if any
if [ "$(docker ps -aq -f name=$CONTAINER_NAME)" ]; then
    echo "Stopping existing container..."
    docker stop $CONTAINER_NAME || true
    docker rm $CONTAINER_NAME || true
fi

# 2. Launch builder container
echo "🔨 Building custom TurboQuant kernels for sm_121..."
# Create a unique, permission-isolated build workspace
BUILD_WORKSPACE=$(mktemp -d -p ~ -t turbo-build-XXXX)
chmod 777 "$BUILD_WORKSPACE"

cat << 'EOF' > "$BUILD_WORKSPACE/build.sh"
#!/bin/bash
set -e
apt-get update && apt-get install -y git cmake build-essential
if [ ! -d "llama.cpp" ]; then
    git clone --branch feature/turboquant-kv-cache https://github.com/test1111111111111112/llama-cpp-turboquant-gemma4 llama.cpp
fi
cd llama.cpp
mkdir -p build && cd build
cmake .. -DGGML_CUDA=ON \
         -DCMAKE_CUDA_ARCHITECTURES=121 \
         -DGGML_CUDA_ENABLE_TURBOQUANT=ON \
         -DGGML_CUDA_ENABLE_TMA=ON \
         -DGGML_CUDA_ENABLE_FA4=ON \
         -DCMAKE_LIBRARY_PATH="/usr/local/cuda/lib64/stubs" \
         -DCMAKE_EXE_LINKER_FLAGS="-L/usr/local/cuda/lib64/stubs -lcuda -Wl,-rpath,'\$ORIGIN'"
cmake --build . --config Release --target llama-server -j $(nproc)

EOF
chmod 777 "$BUILD_WORKSPACE/build.sh"

docker run --rm \
    -v "$BUILD_WORKSPACE":/build \
    -w /build \
    nvidia/cuda:13.0.1-devel-ubuntu22.04 \
    ./build.sh

# 3. Pull model weights (place in volume)
# Note: In a real scenario, we'd use huggingface-cli. For now we assume they exist or we pull via curl.
mkdir -p $(pwd)/models

# 4. Finalize dist and models
echo "📦 Stabilizing production binaries and libraries..."
mkdir -p $(pwd)/dist
BINARY_PATH=$(find "$BUILD_WORKSPACE/llama.cpp/build" -name "llama-server" -type f | head -n 1)
if [ -z "$BINARY_PATH" ]; then
    echo "❌ ERROR: llama-server binary not found. Build may have failed."
    exit 1
fi
cp "$BINARY_PATH" "$(pwd)/dist/llama-server"
chmod +x "$(pwd)/dist/llama-server"

# Capture all libraries
find "$BUILD_WORKSPACE/llama.cpp/build" -name "*.so*" -exec cp {} "$(pwd)/dist/" \;

# Create a robust runner to handle LD_LIBRARY_PATH properly
cat << 'EOF' > $(pwd)/dist/run.sh
#!/bin/bash
export LD_LIBRARY_PATH=/app/bin:/usr/local/cuda/lib64:$LD_LIBRARY_PATH
exec /app/bin/llama-server "$@"
EOF
chmod +x $(pwd)/dist/run.sh

# 5. Launch Production Sidecar
echo "🚢 Launching TurboQuant Sidecar..."
docker run -d \
    --name $CONTAINER_NAME \
    --gpus all \
    --restart always \
    -p $PORT:8080 \
    -v $(pwd)/dist:/app/bin \
    -v $(pwd)/models:/models \
    -e CUDA_VISIBLE_DEVICES=0 \
    --entrypoint "/app/bin/run.sh" \
    nvidia/cuda:13.0.1-devel-ubuntu22.04 \
    -m /models/$MODEL_FILE \
    --cache-type-k turbo4 --cache-type-v turbo4 \
    --flash-attn on --ctx-size 65536 \
    --n-gpu-layers 99 --host 0.0.0.0 --port 8080


echo "✅ Deployment initiated. Check logs with: docker logs -f $CONTAINER_NAME"
