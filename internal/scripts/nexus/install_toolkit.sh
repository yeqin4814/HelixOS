#!/bin/bash
set -e
echo "🚀 Adding NVIDIA Container Toolkit Repository..."
curl -fsSL https://nvidia.github.io/libnvidia-container/gpgkey | gpg --batch --yes --dearmor -o /usr/share/keyrings/nvidia-container-toolkit-keyring.gpg
curl -s -L https://nvidia.github.io/libnvidia-container/stable/deb/nvidia-container-toolkit.list | \
  sed 's#deb https://#deb [signed-by=/usr/share/keyrings/nvidia-container-toolkit-keyring.gpg] https://#g' | \
  tee /etc/apt/sources.list.d/nvidia-container-toolkit.list

echo "📦 Installing NVIDIA Container Toolkit..."
apt-get update
apt-get install -y nvidia-container-toolkit

echo "⚙️ Configuring Docker Runtime..."
nvidia-ctk runtime configure --runtime=docker
systemctl restart docker

echo "✅ Success! NVIDIA Container Runtime is active."
