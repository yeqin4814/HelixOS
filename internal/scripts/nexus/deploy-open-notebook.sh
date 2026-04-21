#!/bin/bash
# Nexus Deployment: Open Notebook & MCP Server
# Host: 100.102.193.58
# Domains: 
#   - notebook.clinivisa.com (Web UI)
#   - notebook-mcp.clinivisa.com (MCP Server)

# 1. Setup directory structure
mkdir -p ~/nexus/open-notebook
cd ~/nexus/open-notebook

# 2. Create Docker Compose file
cat <<EOF > docker-compose.yml
version: '3.8'

services:
  surrealdb:
    image: surrealdb/surrealdb:v2
    command: start --log info --user root --pass root rocksdb:/mydata/mydatabase.db
    user: root
    ports:
      - "8000:8000"
    volumes:
      - ./surreal_data:/mydata
    environment:
      - SURREAL_EXPERIMENTAL_GRAPHQL=true
    restart: always

  open-notebook:
    image: lfnovo/open_notebook:v1-latest
    ports:
      - "8502:8502" # Web UI
      - "5055:5055" # REST API
    environment:
      - OPEN_NOTEBOOK_ENCRYPTION_KEY=\${OPEN_NOTEBOOK_ENCRYPTION_KEY:-change-me-to-a-secure-key}
      - SURREAL_URL=ws://surrealdb:8000/rpc
      - SURREAL_USER=root
      - SURREAL_PASSWORD=root
      - SURREAL_NAMESPACE=open_notebook
      - SURREAL_DATABASE=open_notebook
    volumes:
      - ./notebook_data:/app/data
    depends_on:
      - surrealdb
    restart: always

  open-notebook-mcp:
    image: ghcr.io/astral-sh/uv:python3.12-bookworm-slim
    command: >
      sh -c "uvx open-notebook-mcp"
    ports:
      - "8001:8000" # MCP HTTP Stream
    environment:
      - OPEN_NOTEBOOK_URL=http://open_notebook:5055
      - MCP_TRANSPORT=streamable-http
      - LOG_LEVEL=debug
    depends_on:
      - open-notebook
    restart: always

  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: cloudflared-notebook
    restart: always
    command: tunnel --no-autoupdate run
    environment:
      - TUNNEL_TOKEN=\${CLOUDFLARE_TUNNEL_TOKEN}

EOF

# 3. Success message
echo "--------------------------------------------------------"
echo "✅ Open Notebook Deployment Script Created"
echo "--------------------------------------------------------"
echo "TO DEPLOY:"
echo "1. Export your tokens:"
echo "   export CLOUDFLARE_TUNNEL_TOKEN=<YOUR_TOKEN>"
echo "   export OPEN_NOTEBOOK_ENCRYPTION_KEY=$(openssl rand -hex 32)"
echo "2. Run the stack:"
echo "   docker-compose up -d"
echo ""
echo "This will route:"
echo "- notebook.clinivisa.com -> open-notebook:8502"
echo "- notebook-mcp.clinivisa.com -> open-notebook-mcp:8000"
echo "--------------------------------------------------------"
