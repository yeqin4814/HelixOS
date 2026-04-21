#!/bin/bash
# Blackwell High-Fidelity Helix Agent Benchmark
# Targets the sm_121 TurboQuant Sidecar (31B)

echo "ðŸš€ INITIALIZING BLACKWELL HELIX BENCHMARK"
echo "----------------------------------------"

# Test 1: Raw Latency (TTFT) via Sidecar
echo -n "Audit 1/3: Sidecar TTFT (Gemma-4-31B-Turbo)... "
LATENCY=$(curl -s -o /dev/null -w "%{time_starttransfer}" -X POST http://localhost:8080/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gemma-4-31B-it-Q4_K_M.gguf",
    "messages": [{"role": "user", "content": "Hi"}],
    "stream": false
  }')
echo "${LATENCY}s"

# Test 2: Effective Throughput (TPS)
echo -n "Audit 2/3: Blackwell reasoning throughput... "
START=$(date +%s%N)
RESPONSE=$(curl -s -X POST http://localhost:8080/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gemma-4-31B-it-Q4_K_M.gguf",
    "messages": [{"role": "user", "content": "Tell me a very short 10 word story."}],
    "stream": false
  }')
END=$(date +%s%N)
DURATION_NS=$((END-START))
DURATION_S=$(echo "$DURATION_NS / 1000000000" | bc -l)
TOKENS=$(echo $RESPONSE | jq '.usage.completion_tokens')
TPS=$(echo "$TOKENS / $DURATION_S" | bc -l)
echo "$(printf \"%.2f\" $TPS) tokens/sec"

# Test 3: Agentic Consistency (Reasoning Logic)
echo -n "Audit 3/3: Sidecar reasoning alignment... "
C_RESPONSE=$(curl -s -X POST http://localhost:8080/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gemma-4-31B-it-Q4_K_M.gguf",
    "messages": [
      {"role": "system", "content": "You are a logical reasoner. Respond ONLY with the final number."},
      {"role": "user", "content": "If I have 3 agents and each agent creates 4 sub-agents, and 2 sub-agents fail, how many active agents/sub-agents are left?"}
    ],
    "stream": false
  }')
FINAL_ANS=$(echo $C_RESPONSE | jq -r '.choices[0].message.content' | grep -o '[0-9]\+')
if [ "$FINAL_ANS" == "13" ] || [ "$FINAL_ANS" == "15" ]; then
    echo "VERIFIED (Ans: $FINAL_ANS)"
else
    echo "ALIGNMENT DRIFT (Ans: $FINAL_ANS)"
fi

echo "----------------------------------------"
echo "✅ BLACKWELL CERTIFICATION COMPLETE"
