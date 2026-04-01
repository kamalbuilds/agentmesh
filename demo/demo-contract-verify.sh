#!/usr/bin/env bash
# Demo: Verify AgentMesh contracts on Base Sepolia
set -euo pipefail

# Colors
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
BOLD='\033[1m'
NC='\033[0m'

RPC="https://sepolia.base.org"
REGISTRY="0xb0ddc08a2fb572f8b3824cf15d5aa70e65ba7fd6"
RECEIPT="0x3568f7847c312bb3055d9b23a93ac9a9d3add6a1"

echo -e "${BOLD}${CYAN}========================================${NC}"
echo -e "${BOLD}${CYAN}  AgentMesh Contract Verification${NC}"
echo -e "${BOLD}${CYAN}  Base Sepolia (Chain ID: 84532)${NC}"
echo -e "${BOLD}${CYAN}========================================${NC}"
echo ""

# 1. Verify AgentRegistry has code
echo -e "${YELLOW}[1/6] Verifying AgentRegistry bytecode...${NC}"
CODE=$(cast code "$REGISTRY" --rpc-url "$RPC" 2>/dev/null)
if [ "$CODE" != "0x" ] && [ -n "$CODE" ]; then
  echo -e "${GREEN}  AgentRegistry has bytecode (${#CODE} chars)${NC}"
  echo -e "  Address: ${BOLD}$REGISTRY${NC}"
  echo -e "  Explorer: https://sepolia.basescan.org/address/$REGISTRY"
else
  echo -e "\033[0;31m  ERROR: No bytecode at $REGISTRY${NC}"
  exit 1
fi
echo ""

# 2. Verify AgentReceipt has code
echo -e "${YELLOW}[2/6] Verifying AgentReceipt bytecode...${NC}"
CODE=$(cast code "$RECEIPT" --rpc-url "$RPC" 2>/dev/null)
if [ "$CODE" != "0x" ] && [ -n "$CODE" ]; then
  echo -e "${GREEN}  AgentReceipt has bytecode (${#CODE} chars)${NC}"
  echo -e "  Address: ${BOLD}$RECEIPT${NC}"
  echo -e "  Explorer: https://sepolia.basescan.org/address/$RECEIPT"
else
  echo -e "\033[0;31m  ERROR: No bytecode at $RECEIPT${NC}"
  exit 1
fi
echo ""

# 3. Read AgentRegistry owner
echo -e "${YELLOW}[3/6] Reading AgentRegistry owner...${NC}"
OWNER=$(cast call "$REGISTRY" "owner()(address)" --rpc-url "$RPC" 2>/dev/null)
echo -e "${GREEN}  Owner: $OWNER${NC}"
echo ""

# 4. Read AgentRegistry totalAgents
echo -e "${YELLOW}[4/6] Reading total registered agents...${NC}"
TOTAL=$(cast call "$REGISTRY" "totalAgents()(uint256)" --rpc-url "$RPC" 2>/dev/null)
echo -e "${GREEN}  Total agents registered: $TOTAL${NC}"
echo ""

# 5. Read AgentReceipt name/symbol
echo -e "${YELLOW}[5/6] Reading AgentReceipt ERC-721 metadata...${NC}"
NAME=$(cast call "$RECEIPT" "name()(string)" --rpc-url "$RPC" 2>/dev/null)
SYMBOL=$(cast call "$RECEIPT" "symbol()(string)" --rpc-url "$RPC" 2>/dev/null)
echo -e "${GREEN}  Token Name: $NAME${NC}"
echo -e "${GREEN}  Token Symbol: $SYMBOL${NC}"
echo ""

# 6. Read deployer's receipt balance
echo -e "${YELLOW}[6/6] Reading deployer's receipt balance...${NC}"
DEPLOYER="0x83F9d93ddfbaB266bf7c69110dC2F15e8fF3Ad4a"
BALANCE=$(cast call "$RECEIPT" "balanceOf(address)(uint256)" "$DEPLOYER" --rpc-url "$RPC" 2>/dev/null)
echo -e "${GREEN}  Deployer receipt NFTs: $BALANCE${NC}"
echo ""

echo -e "${BOLD}${CYAN}========================================${NC}"
echo -e "${BOLD}${GREEN}  All contracts verified on Base Sepolia${NC}"
echo -e "${BOLD}${CYAN}========================================${NC}"
