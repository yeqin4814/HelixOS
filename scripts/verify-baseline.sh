#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "[verify:baseline] running type check"
npm run build:type-check

echo "[verify:baseline] running lint"
npm run lint

echo "[verify:baseline] baseline checks passed"
