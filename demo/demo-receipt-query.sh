#!/usr/bin/env bash
# Demo: Query receipts by agent and task from AgentReceipt contract
set -euo pipefail

# Load private key from .env (for deployer address)
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ENV_FILE="$SCRIPT_DIR/../.env"
if [ -f "$ENV_FILE" ]; then
  export $(grep -v '^#' "$ENV_FILE" | grep DEPLOYER_PRIVATE_KEY | xargs)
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
DEPLOYER=$(cast wallet address "${DEPLOYER_PRIVATE_KEY:-0x0000000000000000000000000000000000000000000000000000000000000001}" 2>/dev/null)

echo -e "${BOLD}${CYAN}========================================${NC}"
echo -e "${BOLD}${CYAN}  AgentMesh: Query Receipt Chain${NC}"
echo -e "${BOLD}${CYAN}========================================${NC}"
echo ""

# 1. Check deployer balance
echo -e "${YELLOW}[1/4] Checking deployer receipt balance...${NC}"
BALANCE=$(cast call "$RECEIPT" "balanceOf(address)(uint256)" "$DEPLOYER" --rpc-url "$RPC" 2>/dev/null)
echo -e "${GREEN}  Deployer receipt NFTs: $BALANCE${NC}"
echo ""

if [ "$BALANCE" -eq 0 ] || [ "$BALANCE" = "0" ]; then
  echo -e "${YELLOW}  No receipts minted yet. Run demo-mint-receipt.sh first.${NC}"
  exit 0
fi

# 2. Query receipts by agent
echo -e "${YELLOW}[2/4] Querying receipts for agent $DEPLOYER...${NC}"
AGENT_RECEIPTS=$(cast call "$RECEIPT" "getAgentReceipts(address)(uint256[])" "$DEPLOYER" --rpc-url "$RPC" 2>/dev/null)
echo -e "${GREEN}  Agent receipt IDs: $AGENT_RECEIPTS${NC}"
echo ""

# 3. Read each receipt
echo -e "${YELLOW}[3/4] Reading receipt details...${NC}"
# Parse the array from cast output (format: [1, 2, 3])
IDS=$(echo "$AGENT_RECEIPTS" | tr -d '[]' | tr ',' '\n' | xargs)
COUNT=0
for i in $IDS; do
  COUNT=$((COUNT + 1))
  if [ "$COUNT" -gt 5 ]; then
    echo -e "  ${YELLOW}... and more (showing last 5)${NC}"
    break
  fi
  echo -e "  ${MAGENTA}--- Receipt #$i ---${NC}"

  # Use separate calls for each field via the receipts mapping
  R_AGENT=$(cast call "$RECEIPT" "receipts(uint256)(address,bytes32,string,bytes32,bytes32,uint256,bytes)" "$i" --rpc-url "$RPC" 2>/dev/null)

  # Parse multiline output from cast
  R_AGENTID=$(echo "$R_AGENT" | sed -n '1p' | xargs)
  R_TASKID=$(echo "$R_AGENT" | sed -n '2p' | xargs)
  R_ACTION=$(echo "$R_AGENT" | sed -n '3p' | xargs | tr -d '"')
  R_INHASH=$(echo "$R_AGENT" | sed -n '4p' | xargs)
  R_OUTHASH=$(echo "$R_AGENT" | sed -n '5p' | xargs)
  R_TIME=$(echo "$R_AGENT" | sed -n '6p' | xargs | grep -oE '^[0-9]+')
  R_META=$(echo "$R_AGENT" | sed -n '7p' | xargs)

  echo -e "  Agent:     ${GREEN}$R_AGENTID${NC}"
  echo -e "  Task:      ${GREEN}$R_TASKID${NC}"
  echo -e "  Action:    ${GREEN}$R_ACTION${NC}"
  echo -e "  Input:     ${GREEN}$R_INHASH${NC}"
  echo -e "  Output:    ${GREEN}$R_OUTHASH${NC}"
  if [ -n "$R_TIME" ] && [ "$R_TIME" != "0" ]; then
    HUMAN_TIME=$(date -r "$R_TIME" 2>/dev/null || echo "$R_TIME")
    echo -e "  Timestamp: ${GREEN}$HUMAN_TIME${NC}"
  fi
  # Decode metadata hex to UTF-8
  if [ -n "$R_META" ] && [ "$R_META" != "0x" ]; then
    DECODED_META=$(cast --to-ascii "$R_META" 2>/dev/null || echo "$R_META")
    echo -e "  Metadata:  ${GREEN}$DECODED_META${NC}"
  fi

  # Show NFT owner
  OWNER=$(cast call "$RECEIPT" "ownerOf(uint256)(address)" "$i" --rpc-url "$RPC" 2>/dev/null)
  echo -e "  NFT Owner: ${GREEN}$OWNER${NC}"

  TASK_ID="$R_TASKID"
  echo ""
done

# 4. Query by task (use the last receipt's taskId)
if [ -n "${TASK_ID:-}" ]; then
  echo -e "${YELLOW}[4/4] Querying receipts for task $TASK_ID...${NC}"
  TASK_RECEIPTS=$(cast call "$RECEIPT" "getTaskReceipts(bytes32)(uint256[])" "$TASK_ID" --rpc-url "$RPC" 2>/dev/null)
  echo -e "${GREEN}  Receipt IDs for this task: $TASK_RECEIPTS${NC}"
else
  echo -e "${YELLOW}[4/4] Skipped task query (no receipts to reference)${NC}"
fi

echo ""
echo -e "${BOLD}${CYAN}========================================${NC}"
echo -e "${BOLD}${GREEN}  Receipt chain queried successfully${NC}"
echo -e "${BOLD}${CYAN}========================================${NC}"
