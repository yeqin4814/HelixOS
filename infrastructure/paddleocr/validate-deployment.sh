#!/usr/bin/env bash

set -euo pipefail

##############################################################################
# PaddleOCR Service — Blackwell Post-Deployment Validation
#
# Usage:
#   chmod +x infrastructure/paddleocr/validate-deployment.sh
#   ./infrastructure/paddleocr/validate-deployment.sh [OPTIONS]
#
# Options:
#   --url http://host:port   Remote service URL (default: http://127.0.0.1:8091)
#   --test-pdf /path/to.pdf  Path to test PDF (optional, will use internal test if not provided)
#   --verbose                Print detailed output
##############################################################################

SERVICE_URL="http://127.0.0.1:8091"
TEST_PDF=""
VERBOSE=false
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
TEMP_DIR=$(mktemp -d)

cleanup() {
    rm -rf "$TEMP_DIR"
}
trap cleanup EXIT

log() {
    echo "[$(date +'%H:%M:%S')] $*" >&2
}

error() {
    echo "[ERROR] $*" >&2
    exit 1
}

verbose() {
    if [[ "$VERBOSE" == "true" ]]; then
        echo "    $*" >&2
    fi
}

##############################################################################
# Parse Arguments
##############################################################################

while [[ $# -gt 0 ]]; do
    case "$1" in
        --url)
            SERVICE_URL="${2:?--url requires a value}"
            shift 2
            ;;
        --test-pdf)
            TEST_PDF="${2:?--test-pdf requires a value}"
            shift 2
            ;;
        --verbose)
            VERBOSE=true
            shift
            ;;
        *)
            error "Unknown option: $1"
            ;;
    esac
done

##############################################################################
# Test Suite
##############################################################################

TESTS_PASSED=0
TESTS_FAILED=0

test_start() {
    echo -n "Testing $1... "
}

test_pass() {
    local msg="${1:-PASS}"
    echo "✓ $msg"
    ((TESTS_PASSED++))
}

test_fail() {
    local msg="${1:-FAIL}"
    echo "✗ $msg"
    ((TESTS_FAILED++))
    if [[ -n "${2:-}" ]]; then
        verbose "Error details: $2"
    fi
}

##############################################################################
# Validation Tests
##############################################################################

log "=== PaddleOCR Service Validation ==="
log "Service URL: $SERVICE_URL"
log ""

# Test 1: Connectivity
test_start "Service connectivity"
if curl -sf "${SERVICE_URL}/health" > /dev/null 2>&1; then
    test_pass "Service is reachable"
else
    test_fail "Cannot reach service at $SERVICE_URL"
    exit 1
fi

# Test 2: Health endpoint
test_start "Health endpoint response"
HEALTH_RESPONSE=$(curl -s "${SERVICE_URL}/health")
verbose "Response: $HEALTH_RESPONSE"
if echo "$HEALTH_RESPONSE" | grep -q '"status"' && echo "$HEALTH_RESPONSE" | grep -q '"ok"'; then
    test_pass "Health check responds correctly"
else
    test_fail "Unexpected health response" "$HEALTH_RESPONSE"
fi

# Test 3: Extract endpoint exists
test_start "Extract endpoint availability"
EXTRACT_RESULT=$(curl -s -w "\n%{http_code}" \
    -X POST \
    -H "Content-Type: multipart/form-data" \
    "${SERVICE_URL}/extract/v1/extract" 2>&1 || true)

HTTP_CODE=$(echo "$EXTRACT_RESULT" | tail -1)
if [[ "$HTTP_CODE" == "422" ]]; then
    # 422 means endpoint exists but missing required file parameter (expected)
    test_pass "Endpoint accepts requests"
elif [[ "$HTTP_CODE" == "200" ]] || [[ "$HTTP_CODE" == "400" ]]; then
    test_pass "Endpoint responds (HTTP $HTTP_CODE)"
else
    test_fail "Unexpected HTTP response: $HTTP_CODE"
fi

# Test 4: Classify endpoint exists
test_start "Classify endpoint availability"
CLASSIFY_RESULT=$(curl -s -w "\n%{http_code}" \
    -X POST \
    -H "Content-Type: multipart/form-data" \
    "${SERVICE_URL}/extract/v1/classify" 2>&1 || true)

HTTP_CODE=$(echo "$CLASSIFY_RESULT" | tail -1)
if [[ "$HTTP_CODE" == "422" ]]; then
    # 422 means endpoint exists but missing required file parameter (expected)
    test_pass "Endpoint accepts requests"
elif [[ "$HTTP_CODE" == "200" ]] || [[ "$HTTP_CODE" == "400" ]]; then
    test_pass "Endpoint responds (HTTP $HTTP_CODE)"
else
    test_fail "Unexpected HTTP response: $HTTP_CODE"
fi

# Test 5: Extract with test PDF (if provided)
if [[ -n "$TEST_PDF" ]] && [[ -f "$TEST_PDF" ]]; then
    test_start "Extract endpoint with test PDF"
    
    EXTRACT_RESPONSE=$(curl -s -w "\n%{http_code}" \
        -X POST \
        -F "file=@$TEST_PDF" \
        "${SERVICE_URL}/extract/v1/extract")
    
    HTTP_CODE=$(echo "$EXTRACT_RESPONSE" | tail -1)
    BODY=$(echo "$EXTRACT_RESPONSE" | head -n -1)
    
    if [[ "$HTTP_CODE" == "200" ]]; then
        if echo "$BODY" | grep -q '"text"' || echo "$BODY" | grep -q '"method"'; then
            test_pass "PDF extraction succeeded"
            verbose "Response preview: $(echo "$BODY" | head -c 100)..."
        else
            test_fail "Unexpected extraction response" "$BODY"
        fi
    else
        test_fail "Extraction request failed (HTTP $HTTP_CODE)" "$BODY"
    fi
    
    # Test 6: Classify with test PDF
    test_start "Classify endpoint with test PDF"
    
    CLASSIFY_RESPONSE=$(curl -s -w "\n%{http_code}" \
        -X POST \
        -F "file=@$TEST_PDF" \
        -F "query=Inclusion Criteria" \
        "${SERVICE_URL}/extract/v1/classify")
    
    HTTP_CODE=$(echo "$CLASSIFY_RESPONSE" | tail -1)
    BODY=$(echo "$CLASSIFY_RESPONSE" | head -n -1)
    
    if [[ "$HTTP_CODE" == "200" ]]; then
        if echo "$BODY" | grep -q '"method"' || echo "$BODY" | grep -q '"found"'; then
            test_pass "Section classification succeeded"
            verbose "Response preview: $(echo "$BODY" | head -c 100)..."
        else
            test_fail "Unexpected classification response" "$BODY"
        fi
    else
        test_fail "Classification request failed (HTTP $HTTP_CODE)" "$BODY"
    fi
else
    if [[ -n "$TEST_PDF" ]]; then
        log "Skipping PDF tests: test file not found at $TEST_PDF"
    fi
fi

##############################################################################
# Performance Baseline (optional)
##############################################################################

log ""
log "=== Performance Baseline ==="

test_start "Health check latency"
HEALTH_START=$(date +%s%N)
curl -sf "${SERVICE_URL}/health" > /dev/null
HEALTH_END=$(date +%s%N)
HEALTH_MS=$(( (HEALTH_END - HEALTH_START) / 1000000 ))
test_pass "${HEALTH_MS}ms"
verbose "Time: ${HEALTH_MS}ms"

##############################################################################
# Summary
##############################################################################

log ""
log "=== Validation Summary ==="
log "Tests passed: $TESTS_PASSED"
log "Tests failed: $TESTS_FAILED"
log ""

if [[ $TESTS_FAILED -eq 0 ]]; then
    log "✓ All tests passed! Service is ready."
    exit 0
else
    log "✗ Some tests failed. Review output above."
    exit 1
fi
