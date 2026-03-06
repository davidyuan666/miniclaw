#!/bin/bash
# Test script for MiniClaw API

BASE_URL="http://localhost:8080"
CHAT_ID=751182377

echo "=== MiniClaw API Test ==="
echo ""

# Test health endpoint
echo "1. Health Check:"
curl -s "$BASE_URL/health" | jq .
echo ""

# Test chat endpoint
echo "2. Send Message:"
RESPONSE=$(curl -s -X POST "$BASE_URL/chat" \
  -H "Content-Type: application/json" \
  -d "{\"message\": \"Hello! Who are you?\", \"chatId\": $CHAT_ID}")

echo "$RESPONSE" | jq .
echo ""

# Test get session
echo "3. Get Session:"
curl -s "$BASE_URL/session/$CHAT_ID" | jq .
echo ""

echo "=== Test Complete ==="
