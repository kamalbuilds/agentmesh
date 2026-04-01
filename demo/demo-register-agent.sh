#!/usr/bin/env bash
# Demo: Register an agent on-chain via AgentRegistry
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
BOLD='\033[1m'
NC='\033[0m'

RPC="https://sepolia.base.org"
REGISTRY="0xb0ddc08a2fb572f8b3824cf15d5aa70e65ba7fd6"
DEPLOYER=$(cast wallet address "$DEPLOYER_PRIVATE_KEY" 2>/dev/null)

echo -e "${BOLD}${CYAN}========================================${NC}"
echo -e "${BOLD}${CYAN}  AgentMesh: Register Agent On-Chain${NC}"
echo -e "${BOLD}${CYAN}========================================${NC}"
echo ""

# Use a deterministic agent address for the demo
AGENT_ADDR="$DEPLOYER"
AGENT_NAME="ScoutAgent-Demo"

echo -e "${YELLOW}[1/4] Checking deployer balance...${NC}"
BALANCE=$(cast balance "$DEPLOYER" --rpc-url "$RPC" --ether 2>/dev/null)
echo -e "${GREEN}  Deployer: $DEPLOYER${NC}"
echo -e "${GREEN}  Balance: $BALANCE ETH${NC}"
echo ""

# Check if agent is already registered
echo -e "${YELLOW}[2/4] Checking if agent is already registered...${NC}"
EXISTING=$(cast call "$REGISTRY" "getAgent(address)(string,address,string[],uint256,uint256,uint256,bool)" "$AGENT_ADDR" --rpc-url "$RPC" 2>/dev/null || echo "NOT_REGISTERED")

if echo "$EXISTING" | head -1 | grep -q "ScoutAgent-Demo"; then
  echo -e "${GREEN}  Agent already registered! Skipping registration.${NC}"
  echo ""
  echo -e "${YELLOW}[3/4] Reading on-chain agent data...${NC}"
  echo -e "${GREEN}  $EXISTING${NC}"
else
  echo -e "${GREEN}  Agent not yet registered. Proceeding...${NC}"
  echo ""

  # Register the agent with capabilities
  echo -e "${YELLOW}[3/4] Sending registerAgent transaction...${NC}"
  echo -e "  Agent ID: ${BOLD}$AGENT_ADDR${NC}"
  echo -e "  Name: ${BOLD}$AGENT_NAME${NC}"
  echo -e "  Capabilities: ${BOLD}[\"opportunity-scanning\", \"market-analysis\", \"risk-assessment\"]${NC}"
  echo ""

  TX_HASH=$(cast send "$REGISTRY" \
    "registerAgent(address,string,string[])" \
    "$AGENT_ADDR" \
    "$AGENT_NAME" \
    "[opportunity-scanning,market-analysis,risk-assessment]" \
    --private-key "$DEPLOYER_PRIVATE_KEY" \
    --rpc-url "$RPC" \
    --json 2>/dev/null | jq -r '.transactionHash')

  echo -e "${GREEN}  TX Hash: $TX_HASH${NC}"
  echo -e "  Explorer: https://sepolia.basescan.org/tx/$TX_HASH"
  echo ""
fi

# Read the registered agent
echo -e "${YELLOW}[4/4] Verifying agent on-chain...${NC}"
AGENT_DATA=$(cast call "$REGISTRY" "getAgent(address)(string,address,string[],uint256,uint256,uint256,bool)" "$AGENT_ADDR" --rpc-url "$RPC" 2>/dev/null)
echo -e "${GREEN}  Agent data from chain:${NC}"
echo "$AGENT_DATA" | while IFS= read -r line; do
  echo -e "    ${GREEN}$line${NC}"
done
echo ""

# Read total agents
TOTAL=$(cast call "$REGISTRY" "totalAgents()(uint256)" --rpc-url "$RPC" 2>/dev/null)
echo -e "${GREEN}  Total agents in registry: $TOTAL${NC}"
echo ""

echo -e "${BOLD}${CYAN}========================================${NC}"
echo -e "${BOLD}${GREEN}  Agent registered on Base Sepolia${NC}"
echo -e "${BOLD}${CYAN}========================================${NC}"
