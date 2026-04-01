#!/usr/bin/env bash
# Demo: Mint an ERC-8004 receipt on-chain via AgentReceipt
set -euo pipefail

# Load private key from .env
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ENV_FILE="$SCRIPT_DIR/../.env"
if [ -f "$ENV_FILE" ]; then
  export $(grep -v '^#' "$ENV_FILE" | grep DEPLOYER_PRIVATE_KEY | xargs)
fi

if [ -z "${DEPLOYER_PRIVATE_KEY:-}" ]; then
  echo "ERROR: DEPLOYER_PRIVATE_KEY not set. Add it to .env"
  exit 1
fi

# Colors
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
MAGENTA='\033[0;35m'
BOLD='\033[1m'
NC='\033[0m'

RPC="https://sepolia.base.org"
RECEIPT="0x3568f7847c312bb3055d9b23a93ac9a9d3add6a1"
DEPLOYER=$(cast wallet address "$DEPLOYER_PRIVATE_KEY" 2>/dev/null)

echo -e "${BOLD}${CYAN}========================================${NC}"
echo -e "${BOLD}${CYAN}  AgentMesh: Mint ERC-8004 Receipt${NC}"
echo -e "${BOLD}${CYAN}========================================${NC}"
echo ""

# Generate deterministic hashes for demo data
TASK_ID=$(cast keccak "demo-task-opportunity-scan-$(date +%s)" 2>/dev/null)
INPUT_HASH=$(cast keccak "input:scan Base ecosystem for DeFi opportunities" 2>/dev/null)
OUTPUT_HASH=$(cast keccak "output:found 3 yield opportunities above 15% APY" 2>/dev/null)
ACTION_TYPE="opportunity-scan"
METADATA=$(cast --from-utf8 '{"source":"coingecko","confidence":0.92,"opportunities":3}' 2>/dev/null)

echo -e "${YELLOW}[1/4] Preparing receipt data...${NC}"
echo -e "  Agent ID:    ${BOLD}$DEPLOYER${NC}"
echo -e "  Task ID:     ${MAGENTA}$TASK_ID${NC}"
echo -e "  Action:      ${BOLD}$ACTION_TYPE${NC}"
echo -e "  Input Hash:  ${MAGENTA}$INPUT_HASH${NC}"
echo -e "  Output Hash: ${MAGENTA}$OUTPUT_HASH${NC}"
echo -e "  Metadata:    ${BOLD}{\"source\":\"coingecko\",\"confidence\":0.92,\"opportunities\":3}${NC}"
echo ""

# Check current balance
echo -e "${YELLOW}[2/4] Current deployer receipt balance...${NC}"
BEFORE_BAL=$(cast call "$RECEIPT" "balanceOf(address)(uint256)" "$DEPLOYER" --rpc-url "$RPC" 2>/dev/null)
echo -e "${GREEN}  Deployer receipts before: $BEFORE_BAL${NC}"
echo ""

# Mint the receipt
echo -e "${YELLOW}[3/4] Minting ERC-8004 receipt on Base Sepolia...${NC}"
TX_RESULT=$(cast send "$RECEIPT" \
  "mintReceipt(address,bytes32,string,bytes32,bytes32,bytes)" \
  "$DEPLOYER" \
  "$TASK_ID" \
  "$ACTION_TYPE" \
  "$INPUT_HASH" \
  "$OUTPUT_HASH" \
  "$METADATA" \
  --private-key "$DEPLOYER_PRIVATE_KEY" \
  --rpc-url "$RPC" \
  --json 2>/dev/null)

TX_HASH=$(echo "$TX_RESULT" | jq -r '.transactionHash')
BLOCK=$(echo "$TX_RESULT" | jq -r '.blockNumber')
GAS=$(echo "$TX_RESULT" | jq -r '.gasUsed')
STATUS=$(echo "$TX_RESULT" | jq -r '.status')

echo -e "${GREEN}  TX Hash:  $TX_HASH${NC}"
echo -e "${GREEN}  Block:    $BLOCK${NC}"
echo -e "${GREEN}  Gas Used: $GAS${NC}"
echo -e "${GREEN}  Status:   $STATUS${NC}"
echo -e "  Explorer: https://sepolia.basescan.org/tx/$TX_HASH"
echo ""

# Read back the receipt via agent receipts
echo -e "${YELLOW}[4/4] Reading minted receipt from chain...${NC}"
AGENT_RECEIPT_IDS=$(cast call "$RECEIPT" "getAgentReceipts(address)(uint256[])" "$DEPLOYER" --rpc-url "$RPC" 2>/dev/null)
# Extract the last token ID from the array
TOKEN_ID=$(echo "$AGENT_RECEIPT_IDS" | tr -d '[]' | tr ',' '\n' | tail -1 | xargs)

echo -e "  Token ID: ${BOLD}$TOKEN_ID${NC}"
RECEIPT_DATA=$(cast call "$RECEIPT" \
  "getReceipt(uint256)((address,bytes32,string,bytes32,bytes32,uint256,bytes))" \
  "$TOKEN_ID" \
  --rpc-url "$RPC" 2>/dev/null)

echo -e "${GREEN}  On-chain receipt data:${NC}"
echo "$RECEIPT_DATA" | while IFS= read -r line; do
  echo -e "    ${GREEN}$line${NC}"
done
echo ""

# Verify the NFT owner
OWNER=$(cast call "$RECEIPT" "ownerOf(uint256)(address)" "$TOKEN_ID" --rpc-url "$RPC" 2>/dev/null)
echo -e "${GREEN}  NFT Owner: $OWNER${NC}"
echo -e "${GREEN}  Receipt is an ERC-721 NFT, verifiable and transferable${NC}"
echo ""

echo -e "${BOLD}${CYAN}========================================${NC}"
echo -e "${BOLD}${GREEN}  ERC-8004 Receipt minted on Base Sepolia${NC}"
echo -e "${BOLD}${CYAN}========================================${NC}"
