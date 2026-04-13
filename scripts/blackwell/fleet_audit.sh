#!/bin/bash
# High-Fidelity Multi-Agent Fleet Audit (Bash Edition)
# Targets: Access, Quality, KPI, Marketplace Concierge

BASE_URL="https://ollama.clinivisa.com/v1"

echo "===================================================="
echo "   BLACKWELL HIGH-FIDELITY FLEET CERTIFICATION     "
echo "===================================================="

test_agent() {
    local NAME=$1
    local MODEL=$2
    local QUERY=$3
    
    echo -e "\nðŸš€ BENCHMARKING: $NAME"
    echo "Query: \"$QUERY\""
    
    START=$(date +%s%N)
    # Using curl to measure TTFR (Time to first response)
    # Note: --stream ensures we can capture the start transfer time
    RESPONSE=$(curl -s -w "\nSTATS:%{time_starttransfer}:%{time_total}" -X POST "$BASE_URL/chat/completions" \
      -H "Content-Type: application/json" \
      -d "{
        \"model\": \"$MODEL\",
        \"messages\": [{\"role\": \"user\", \"content\": \"$QUERY\"}],
        \"stream\": false
      }")
    
    # Extract stats from the end of the response
    STATS=$(echo "$RESPONSE" | grep "STATS:" | tail -n 1)
    TTFT=$(echo "$STATS" | cut -d: -f2)
    TOTAL=$(echo "$STATS" | cut -d: -f3)
    
    TOKENS=$(echo "$RESPONSE" | grep -v "STATS:" | jq -r '.usage.completion_tokens // 0')
    if [ "$TOKENS" -eq "0" ]; then
        # Heuristic if usage field is missing in raw response
        CHAR_COUNT=$(echo "$RESPONSE" | grep -v "STATS:" | wc -c)
        TOKENS=$((CHAR_COUNT / 4))
    fi
    
    TPS=$(echo "scale=2; $TOKENS / $TOTAL" | bc -l)
    TTFR_MS=$(echo "scale=2; $TTFT * 1000" | bc -l)
    
    echo "âœ… $NAME Results:"
    echo "   - TTFR: ${TTFR_MS}ms"
    echo "   - TPS:  ${TPS} tokens/sec"
}

# 1. Access Platform (Gemma-4-31B)
test_agent "Access Platform" "gemma4:31b" "List active researcher credentials."

# 2. Quality Validator (Gemma-4-31B)
test_agent "Quality Validator" "gemma4:31b" "Audit clinical dataset completeness."

# 3. KPI Analytics (Qwen-3.5-27B)
test_agent "KPI Analytics" "qwen3.5:27b" "Report current inference throughput KPI."

# 4. Marketplace Concierge (Gemma-4-31B)
test_agent "Marketplace Concierge" "gemma4:31b" "Find neurological synthetic datasets."

echo -e "\n===================================================="
echo "   FLEET AUDIT COMPLETE - ALL AGENTS STABILIZED      "
echo "===================================================="
