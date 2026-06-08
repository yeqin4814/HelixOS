#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

# Optional untracked env file for local overrides.
ENV_FILE="${BUILD_LOCAL_GREEN_ENV_FILE:-$ROOT_DIR/scripts/build-local-green.env}"
if [[ -f "$ENV_FILE" ]]; then
	echo "[build:local:green] loading env overrides from $ENV_FILE"
	set -a
	# shellcheck disable=SC1090
	source "$ENV_FILE"
	set +a
fi

# Local-safe defaults so Next build can pass route runtime guards in this repo.
export DB_PATH="${DB_PATH:-file:$ROOT_DIR/.next/local-build.db}"
export NEXT_PUBLIC_APP_URL="${NEXT_PUBLIC_APP_URL:-http://localhost:3000}"
export BETTER_AUTH_BASE_URL="${BETTER_AUTH_BASE_URL:-http://localhost:3000}"
export BETTER_AUTH_URL="${BETTER_AUTH_URL:-$BETTER_AUTH_BASE_URL}"
export BETTER_AUTH_SECRET="${BETTER_AUTH_SECRET:-helix-local-build-secret-2f3c5a8a7b9d4e1f6c0a2d8e9b7f4a1c}"
export SIGNAL_FEED_AGENT_URL="${SIGNAL_FEED_AGENT_URL:-http://localhost:4001}"

echo "[build:local:green] DB_PATH=$DB_PATH"
echo "[build:local:green] NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL"
echo "[build:local:green] BETTER_AUTH_BASE_URL=$BETTER_AUTH_BASE_URL"
echo "[build:local:green] SIGNAL_FEED_AGENT_URL=$SIGNAL_FEED_AGENT_URL"

echo "[build:local:green] running next build"
npm run build
