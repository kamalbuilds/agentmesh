#!/bin/bash
# AgentMesh Demo: Task Submission & Decomposition
# Shows how a complex task gets decomposed into subtasks by the coordination engine

BASE_URL="${BASE_URL:-http://localhost:3000}"

# Colors
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
WHITE='\033[1;37m'
DIM='\033[2m'
NC='\033[0m'

echo ""
echo -e "${WHITE}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${WHITE}║${CYAN}   AgentMesh: Multi-Agent Coordination Protocol${WHITE}          ║${NC}"
echo -e "${WHITE}║${DIM}   Task Submission & Decomposition Demo${WHITE}                  ║${NC}"
echo -e "${WHITE}╚══════════════════════════════════════════════════════════╝${NC}"
echo ""

# Step 1: Show registered agents
echo -e "${YELLOW}[1/3]${NC} ${WHITE}Listing registered agents...${NC}"
echo -e "${DIM}  curl -s $BASE_URL/api/agents${NC}"
echo ""

AGENTS=$(curl -s "$BASE_URL/api/agents")
if [ $? -ne 0 ] || [ -z "$AGENTS" ]; then
  echo -e "\033[0;31m  ERROR: Dev server not running on $BASE_URL\033[0m"
  echo -e "  Start it with: cd agentmesh && npm run dev"
  exit 1
fi

echo "$AGENTS" | python3 -c "
import json, sys
agents = json.load(sys.stdin)
for a in agents:
    status_color = '\033[0;32m' if a['status'] == 'idle' else '\033[1;33m'
    print(f\"  \033[1;36m{a['name']}\033[0m ({a['type']})  {status_color}{a['status']}\033[0m\")
    caps = ', '.join(a.get('capabilities', []))
    print(f\"    Capabilities: {caps}\")
    print(f\"    Reputation: {a.get('reputation', 0)}  Address: {a['address'][:20]}...\")
    print()
"

sleep 2

# Step 2: Submit a complex task
TASK_DESC="Analyze the top DeFi lending protocols, evaluate risk-reward profiles, and execute an optimal yield strategy across Aave, Compound, and MakerDAO"

echo -e "${YELLOW}[2/3]${NC} ${WHITE}Submitting task to coordination engine...${NC}"
echo -e "${DIM}  POST $BASE_URL/api/tasks${NC}"
echo ""
echo -e "  Task: ${CYAN}\"$TASK_DESC\"${NC}"
echo ""

TASK_RESPONSE=$(curl -s -X POST "$BASE_URL/api/tasks" \
  -H "Content-Type: application/json" \
  -d "{\"description\": \"$TASK_DESC\"}")

TASK_ID=$(echo "$TASK_RESPONSE" | python3 -c "import json,sys; print(json.load(sys.stdin).get('id',''))" 2>/dev/null)
TASK_STATUS=$(echo "$TASK_RESPONSE" | python3 -c "import json,sys; print(json.load(sys.stdin).get('status',''))" 2>/dev/null)

if [ -z "$TASK_ID" ]; then
  echo -e "\033[0;31m  ERROR: Task submission failed\033[0m"
  echo "$TASK_RESPONSE"
  exit 1
fi

echo -e "  ${GREEN}Task created:${NC} $TASK_ID"
echo -e "  ${GREEN}Status:${NC} $TASK_STATUS"
echo ""

sleep 1

# Step 3: Show task decomposition
echo -e "${YELLOW}[3/3]${NC} ${WHITE}Fetching task decomposition...${NC}"
echo -e "${DIM}  GET $BASE_URL/api/tasks/$TASK_ID${NC}"
echo ""

sleep 2

TASK_DETAIL=$(curl -s "$BASE_URL/api/tasks/$TASK_ID")

echo "$TASK_DETAIL" | python3 -c "
import json, sys
task = json.load(sys.stdin)
print(f\"  Status: \033[1;33m{task['status']}\033[0m\")
subtasks = task.get('subtasks', [])
print(f\"  Subtasks: {len(subtasks)}\")
print()
for i, st in enumerate(subtasks):
    agent = st.get('assignedAgentId', 'pending')
    status_color = '\033[0;32m' if st['status'] == 'complete' else '\033[1;33m'
    print(f\"  \033[1;36m[{i+1}]\033[0m {st['description'][:80]}\")
    print(f\"      Capability: {st['requiredCapability']}  Status: {status_color}{st['status']}\033[0m  Agent: {agent}\")
    if st.get('result'):
        result_preview = str(st['result'])[:100]
        print(f\"      Result: {result_preview}...\")
    print()

receipts = task.get('receipts', [])
if receipts:
    print(f\"  \033[1;37mReceipts generated: {len(receipts)}\033[0m\")
    for r in receipts:
        print(f\"    \033[0;32m✓\033[0m {r['actionType']} by {r['agentId'][:12]}..  txHash: {r.get('txHash', 'n/a')[:16]}...\")
"

echo ""
echo -e "${WHITE}══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Task submitted and decomposed into agent subtasks.${NC}"
echo -e "${DIM}  Run demo-coordination-flow.sh to watch agents execute.${NC}"
echo -e "${WHITE}══════════════════════════════════════════════════════════${NC}"
echo ""
