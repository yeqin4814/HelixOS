#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "[init-dev] repo: $ROOT_DIR"

if [[ ! -f .env.local && -f .env.example ]]; then
  cp .env.example .env.local
  echo "[init-dev] created .env.local from .env.example"
fi

if command -v node >/dev/null 2>&1; then
  echo "[init-dev] node: $(node --version)"
else
  echo "[init-dev] node is not installed" >&2
  exit 1
fi

if command -v npm >/dev/null 2>&1; then
  echo "[init-dev] npm: $(npm --version)"
else
  echo "[init-dev] npm is not installed" >&2
  exit 1
fi

if [[ ! -d node_modules ]]; then
  echo "[init-dev] node_modules missing; running npm install --legacy-peer-deps"
  npm install --legacy-peer-deps
else
  echo "[init-dev] node_modules already present"
fi

echo "[init-dev] next steps: npm run verify:baseline"
