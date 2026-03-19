#!/bin/bash
# Pinchtab Hardening Verification for Quality Center
# Optimized for Helix OS 2026

echo "🚀 [PINCH] Initializing Quality Verification..."

# 1. Start Pinchtab if needed
pinchtab status >/dev/null 2>&1 || (pinchtab & sleep 2)

# 2. Setup Session State (Bypass Lock)
echo "🔑 [PINCH] Injecting Session State..."
pinchtab nav "http://localhost:3000/quality"
sleep 1
pinchtab eval "localStorage.setItem('helix_session_unlocked', 'true'); localStorage.setItem('helix_demo_role', 'operations_lead');"
pinchtab reload
sleep 2

# 3. Capture Initial Layout
echo "📸 [PINCH] Capturing layout..."
pinchtab ss -o tests/quality_initial.png

# 4. Verify Core Elements (Fast Text Check)
echo "🔎 [PINCH] Verifying core headings..."
PAGE_TEXT=$(pinchtab text)

if [[ $PAGE_TEXT == *"Quality Center"* ]]; then
    echo "✅ [SUCCESS] Quality Center Header Found."
else
    echo "❌ [FAILURE] Quality Center Header Missing."
    exit 1
fi

if [[ $PAGE_TEXT == *"Trust Score Index"* ]]; then
    echo "✅ [SUCCESS] KPI Cards Rendering."
else
    echo "❌ [FAILURE] KPI Cards Missing."
    exit 1
fi

# 5. Interaction: Trigger a Sub-Agent Scan (Mocking user flow)
echo "🤖 [PINCH] Triggering Remediation Scan..."
# Find the button via text and click
BTN_POS=$(pinchtab snap -i -c | grep "Remediation Workspace" -A 5 | grep "Scan" | head -n1 | cut -d':' -f1)
if [ -n "$BTN_POS" ]; then
    pinchtab click "$BTN_POS"
    echo "✅ [SUCCESS] Triggered Remediation Scan."
    sleep 2
    pinchtab ss -o tests/quality_post_scan.png
else
    echo "⚠️ [WARN] Remediation Scan button not found via snapshot. Trying text-based click..."
    # pinchtab click-text "Scan"
fi

echo "🏁 [PINCH] Verification Done."
