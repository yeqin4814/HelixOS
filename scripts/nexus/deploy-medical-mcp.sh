#!/bin/bash
# Nexus Deployment: Medical-MCP Server
# Host: 100.102.193.58
# Domain: medical.clinivisa.com (via Cloudflare Tunnel)

# 1. Update system and install dependencies
sudo apt-get update && sudo apt-get install -y docker.io docker-compose

# 2. Setup directory structure
mkdir -p ~/nexus/medical-mcp
cd ~/nexus/medical-mcp

# 3. Create Docker Compose file
cat <<EOF > docker-compose.yml
version: '3.8'

services:
  medical-mcp:
    image: jamesanz/medical-mcp:latest
    container_name: medical-mcp
    restart: always
    ports:
      - "8080:8080"
    environment:
      - PORT=8080
      - LOG_LEVEL=debug
      - CACHE_THRESHOLD=5000
    
  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: cloudflared-medical
    restart: always
    command: tunnel --no-autoupdate run
    environment:
      - TUNNEL_TOKEN=\${CLOUDFLARE_TUNNEL_TOKEN}

EOF

# 4. Success message and manual step instructions
echo "--------------------------------------------------------"
echo "✅ Nexus Medical MCP Deployment Script Created"
echo "--------------------------------------------------------"
echo "TO DEPLOY:"
echo "1. Export your Cloudflare Tunnel Token:"
echo "   export CLOUDFLARE_TUNNEL_TOKEN=<YOUR_TOKEN>"
echo "2. Run the stack:"
echo "   docker-compose up -d"
echo ""
echo "This will route medical.clinivisa.com (id: medical-mcp) via the tunnel."
echo "--------------------------------------------------------"
