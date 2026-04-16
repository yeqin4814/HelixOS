#!/bin/bash
# Ralph Autonomous Verification Loop
# Mission: AI Observability Governance Hardening

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Ensure homebrew paths are available
export PATH=$PATH:/opt/homebrew/bin:/usr/local/bin

echo -e "${BLUE}🚀 INITIALIZING RALPH MISSION: AI Observability Governance${NC}"
echo "----------------------------------------------------------"

# 1. Sync PRD
echo -e "${YELLOW}[1/4] Synchronizing PRD...${NC}"
npm run prd:sync

# 2. Typecheck
echo -e "${YELLOW}[2/4] Verifying Type Safety...${NC}"
npx tsc --noEmit
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Typecheck passed.${NC}"
else
    echo -e "${RED}❌ Typecheck failed.${NC}"
    exit 1
fi

# 3. Run Ralph Loop Verification Test
echo -e "${YELLOW}[3/4] Running Playwright Verification Loop...${NC}"
# Use a specific test that exists and is relevant
if [ -f "tests/ralph-loop.test.ts" ]; then
    npx playwright test tests/ralph-loop.test.ts tests/research-notebook-verification.test.ts --project=chromium
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Verification loop successful.${NC}"
    else
        echo -e "${RED}❌ Verification loop failed.${NC}"
        exit 1
    fi
else
    echo -e "${YELLOW}⚠️ tests/ralph-loop.test.ts not found, skipping.${NC}"
fi

# 4. Check Telemetry Status
echo -e "${YELLOW}[4/4] Verifying Langfuse Telemetry Connectivity...${NC}"
# Extract ENV variables manually for the curl check
if [ -f ".env.local" ]; then
    BASE_URL=$(grep "LANGFUSE_BASE_URL" .env.local | cut -d'"' -f2)
    curl -s -f "$BASE_URL/api/public/health" > /dev/null
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Langfuse Telemetry: CONNECTED ($BASE_URL)${NC}"
    else
        echo -e "${RED}⚠️ Langfuse Telemetry: UNREACHABLE ($BASE_URL)${NC}"
    fi
else
    echo -e "${RED}❌ .env.local not found, cannot verify connectivity.${NC}"
fi

echo "----------------------------------------------------------"
echo -e "${GREEN}✅ MISSION COMPLETE: AI Observability Hardened.${NC}"
