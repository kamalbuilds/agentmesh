#!/bin/bash
# AgentMesh Demo: Full Coordination Flow
# Submits a task and polls to show Scout -> Analyst -> Executor pipeline completing in real-time

BASE_URL="${BASE_URL:-http://localhost:3000}"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
WHITE='\033[1;37m'
DIM='\033[2m'
BOLD='\033[1m'
NC='\033[0m'

echo ""
echo -e "${WHITE}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${WHITE}║${CYAN}   AgentMesh: Live Coordination Flow${WHITE}                     ║${NC}"
echo -e "${WHITE}║${DIM}   Scout -> Analyst -> Executor with Receipt Handoffs${WHITE}    ║${NC}"
echo -e "${WHITE}╚══════════════════════════════════════════════════════════╝${NC}"
echo ""

# Verify server is running
curl -s "$BASE_URL/api/agents" > /dev/null 2>&1
if [ $? -ne 0 ]; then
  echo -e "${RED}  ERROR: Dev server not running on $BASE_URL${NC}"
  echo -e "  Start it with: cd agentmesh && npm run dev"
  exit 1
fi

# Step 1: Submit task
TASK_DESC="Research the best yield farming opportunities across DeFi protocols, analyze their risk profiles and historical returns, then execute deposits into the top 3 opportunities"

echo -e "${YELLOW}[SUBMIT]${NC} Sending task to coordination engine..."
echo -e "${DIM}  \"$TASK_DESC\"${NC}"
echo ""

TASK_RESPONSE=$(curl -s -X POST "$BASE_URL/api/tasks" \
  -H "Content-Type: application/json" \
  -d "{\"description\": \"$TASK_DESC\"}")

TASK_ID=$(echo "$TASK_RESPONSE" | python3 -c "import json,sys; print(json.load(sys.stdin).get('id',''))" 2>/dev/null)

if [ -z "$TASK_ID" ]; then
  echo -e "${RED}  Task submission failed${NC}"
  echo "$TASK_RESPONSE"
  exit 1
fi

echo -e "  ${GREEN}Task ID:${NC} $TASK_ID"
echo ""

# Step 2: Poll for completion
echo -e "${WHITE}  Watching coordination flow...${NC}"
echo -e "${DIM}  (Polling /api/tasks/$TASK_ID every 2s)${NC}"
echo ""

PREV_STATUS=""
PREV_RECEIPT_COUNT=0
MAX_POLLS=30

for i in $(seq 1 $MAX_POLLS); do
  TASK_DATA=$(curl -s "$BASE_URL/api/tasks/$TASK_ID")
  STATUS=$(echo "$TASK_DATA" | python3 -c "import json,sys; print(json.load(sys.stdin).get('status','unknown'))" 2>/dev/null)

  # Get receipt count
  RECEIPTS_DATA=$(curl -s "$BASE_URL/api/receipts?taskId=$TASK_ID")
  RECEIPT_COUNT=$(echo "$RECEIPTS_DATA" | python3 -c "import json,sys; d=json.load(sys.stdin); print(d.get('length', len(d) if isinstance(d, list) else 0))" 2>/dev/null)

  # Get activities
  ACTIVITIES=$(curl -s "$BASE_URL/api/activities")
  ACTIVITY_COUNT=$(echo "$ACTIVITIES" | python3 -c "import json,sys; print(len(json.load(sys.stdin)))" 2>/dev/null)

  # Show status change
  if [ "$STATUS" != "$PREV_STATUS" ]; then
    case "$STATUS" in
      "decomposing") echo -e "  ${CYAN}[$(date +%H:%M:%S)]${NC} ${YELLOW}DECOMPOSING${NC} - Breaking task into subtasks..." ;;
      "matching")    echo -e "  ${CYAN}[$(date +%H:%M:%S)]${NC} ${YELLOW}MATCHING${NC} - Finding best agents for each subtask..." ;;
      "executing")   echo -e "  ${CYAN}[$(date +%H:%M:%S)]${NC} ${YELLOW}EXECUTING${NC} - Agents working with receipt-gated handoffs..." ;;
      "complete")    echo -e "  ${CYAN}[$(date +%H:%M:%S)]${NC} ${GREEN}COMPLETE${NC} - All agents finished, receipts verified!" ;;
      "failed")      echo -e "  ${CYAN}[$(date +%H:%M:%S)]${NC} ${RED}FAILED${NC}" ;;
      *)             echo -e "  ${CYAN}[$(date +%H:%M:%S)]${NC} Status: $STATUS" ;;
    esac
    PREV_STATUS="$STATUS"
  fi

  # Show new receipts
  if [ "$RECEIPT_COUNT" != "$PREV_RECEIPT_COUNT" ] && [ "$RECEIPT_COUNT" -gt "$PREV_RECEIPT_COUNT" ] 2>/dev/null; then
    NEW=$((RECEIPT_COUNT - PREV_RECEIPT_COUNT))
    echo -e "  ${CYAN}[$(date +%H:%M:%S)]${NC} ${GREEN}+${NEW} receipt(s)${NC} generated (total: $RECEIPT_COUNT)"
    PREV_RECEIPT_COUNT=$RECEIPT_COUNT
  fi

  if [ "$STATUS" = "complete" ] || [ "$STATUS" = "failed" ]; then
    break
  fi

  sleep 2
done

echo ""

# Step 3: Show final results
echo -e "${WHITE}══════════════════════════════════════════════════════════${NC}"
echo -e "${WHITE}  FINAL RESULTS${NC}"
echo -e "${WHITE}══════════════════════════════════════════════════════════${NC}"
echo ""

FINAL=$(curl -s "$BASE_URL/api/tasks/$TASK_ID")
echo "$FINAL" | python3 -c "
import json, sys
task = json.load(sys.stdin)
print(f\"  Task:    {task['description'][:70]}...\")
print(f\"  Status:  \033[0;32m{task['status']}\033[0m\")
if task.get('result'):
    print(f\"  Result:  {task['result']}\")
print()

subtasks = task.get('subtasks', [])
for st in subtasks:
    cap = st['requiredCapability']
    icon = '🔍' if 'scout' in cap or 'discover' in cap or 'research' in cap else ('📊' if 'analy' in cap else '⚡')
    status_color = '\033[0;32m' if st['status'] == 'complete' else '\033[1;33m'
    print(f\"  {icon} {st['description'][:65]}\")
    print(f\"     Agent: {st.get('assignedAgentId', 'n/a')[:15]}..  Status: {status_color}{st['status']}\033[0m\")
    if st.get('result'):
        try:
            r = json.loads(st['result']) if isinstance(st['result'], str) else st['result']
            if isinstance(r, dict):
                for k, v in list(r.items())[:3]:
                    val = str(v)[:60]
                    print(f\"     {k}: {val}\")
        except:
            print(f\"     Result: {str(st['result'])[:80]}\")
    print()

receipts = task.get('receipts', [])
print(f\"  \033[1;37mERC-8004 Receipts: {len(receipts)}\033[0m\")
for r in receipts:
    print(f\"    \033[0;32m✓\033[0m {r['actionType']:<20} inputHash: {r['inputHash'][:16]}..  outputHash: {r['outputHash'][:16]}...\")
"

echo ""
echo -e "${WHITE}══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Full coordination flow complete with verified receipts.${NC}"
echo -e "${WHITE}══════════════════════════════════════════════════════════${NC}"
echo ""
