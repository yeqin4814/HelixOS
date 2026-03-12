#!/bin/bash
# Pinchtab Interactive Validation Script for OMOP Conversion

echo "[INFO] Starting Pinchtab Validation..."

# 1. Start Server (if not running)
pinchtab status >/dev/null 2>&1 || (pinchtab & sleep 2)

# 2. Navigate to OMOP Conversion
echo "[INFO] Navigating to http://localhost:3000/omop-conversion"
pinchtab nav "http://localhost:3000/omop-conversion"
sleep 2

# 3. Bypass Lock Screen directly via State Injection (if possible)
# Note: Since the eval endpoint is currently 404, we manually unlock once or use native keys
echo "[INFO] Unlocking system..."
pinchtab snap -i -c > /tmp/snap.txt
E_INPUT=$(grep "Enter system access code" /tmp/snap.txt | head -n1 | cut -d':' -f1)
E_BUTTON=$(grep "Unlock System" /tmp/snap.txt | head -n1 | cut -d':' -f1)

if [ -n "$E_INPUT" ]; then
    pinchtab type "$E_INPUT" "HelixOS2026"
    pinchtab click "$E_BUTTON"
    sleep 3
fi

# 4. Set Persona to Operations Lead
# Use pinchtab snap to find persona switcher or click it if you know the ref.

echo "[INFO] Capturing initial view..."
pinchtab ss -o omop_initial_view.png

# 5. Verify Hub structural elements
echo "[INFO] Verifying structural elements..."
# pinchtab text returns JSON, we just check if it contains the strings
PAGE_TEXT=$(pinchtab text)

if [[ $PAGE_TEXT == *"Agentic OMOP Conversion"* ]]; then
    echo "[SUCCESS] Heading found."
else
    echo "[FAILURE] Heading not found."
    # exit 1
fi

if [[ $PAGE_TEXT == *"Map"* ]] && [[ $PAGE_TEXT == *"Convert"* ]]; then
    echo "[SUCCESS] Navigation tabs found."
else
    echo "[FAILURE] Tabs missing."
    # exit 1
fi

echo "[INFO] Validation Complete. See omop_initial_view.png for results."
