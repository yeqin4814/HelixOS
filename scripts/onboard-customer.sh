#!/bin/bash
set -euo pipefail

# Helix OS — Customer Onboarding Script
# Usage: ./scripts/onboard-customer.sh <name> <tier> <cloud>
#
# Arguments:
#   name   — Customer name (e.g. "Eli Lilly")
#   tier   — License tier: starter | professional | enterprise (default: enterprise)
#   cloud  — Cloud provider: aws | azure | gcp (default: aws)
#
# Example:
#   ./scripts/onboard-customer.sh "Eli Lilly" enterprise aws

NAME=${1:?"Usage: onboard-customer.sh <name> [tier] [cloud]"}
TIER=${2:-"enterprise"}
CLOUD=${3:-"aws"}

# Validate tier
if [[ ! "$TIER" =~ ^(starter|professional|enterprise)$ ]]; then
  echo "Error: tier must be one of: starter, professional, enterprise"
  exit 1
fi

# Validate cloud
if [[ ! "$CLOUD" =~ ^(aws|azure|gcp)$ ]]; then
  echo "Error: cloud must be one of: aws, azure, gcp"
  exit 1
fi

ID=$(echo "$NAME" | tr '[:upper:]' '[:lower:]' | tr ' ' '-')
DIR="customers/$ID"

if [ -d "$DIR" ]; then
  echo "Error: Customer directory $DIR already exists"
  exit 1
fi

mkdir -p "$DIR/branding" "$DIR/infra"

cat > "$DIR/helix.manifest.json" << EOF
{
  "customer": {
    "id": "$ID",
    "name": "$NAME",
    "tier": "$TIER",
    "cloud": "$CLOUD",
    "region": ""
  },
  "modules": [],
  "suites": [],
  "personas": [],
  "branding": {
    "appName": "$NAME Data Platform",
    "primaryColor": "#0066CC",
    "logoPath": "./branding/logo.svg"
  },
  "features": {},
  "env": {}
}
EOF

# Copy cloud-specific infra templates
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(dirname "$SCRIPT_DIR")"
TEMPLATE_DIR="$REPO_ROOT/templates/$CLOUD"

if [ -d "$TEMPLATE_DIR" ]; then
  cp "$TEMPLATE_DIR/"* "$DIR/infra/" 2>/dev/null || true
fi

echo ""
echo "Customer scaffolded at $DIR"
echo ""
echo "Next steps:"
echo "  1. Edit $DIR/helix.manifest.json to add modules and personas"
echo "  2. Add branding assets to $DIR/branding/"
echo "  3. Set region in the manifest"
echo "  4. Build: npx @helix/customer-builder build --manifest $DIR/helix.manifest.json --output dist/$ID"
echo ""
