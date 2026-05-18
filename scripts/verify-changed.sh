#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "[verify:changed] running type check"
npm run build:type-check

mapfile -t CHANGED_FILES < <(
  git diff --name-only --diff-filter=ACMRTUXB HEAD -- \
    '*.js' '*.jsx' '*.ts' '*.tsx' '*.mjs' '*.cjs' 2>/dev/null || true
)

if [[ ${#CHANGED_FILES[@]} -eq 0 ]]; then
  echo "[verify:changed] no changed JS/TS files detected; falling back to full lint"
  npm run lint
else
  echo "[verify:changed] linting changed files"
  npx eslint "${CHANGED_FILES[@]}"
fi

echo "[verify:changed] changed-scope checks passed"
