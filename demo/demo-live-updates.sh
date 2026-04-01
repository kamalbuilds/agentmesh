#!/usr/bin/env bash
# AgentMesh Live Updates Demo
# Submits a task via API and describes what the dashboard displays at each phase.
# Run this while watching the dashboard in a browser at localhost:3000/dashboard
#
# Prerequisites:
#   - Dev server running on port 3000 (npm run dev)
#   - Browser open to http://localhost:3000/dashboard

set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3000}"
BOLD="\033[1m"
DIM="\033[2m"
BLUE="\033[34m"
GREEN="\033[32m"
CYAN="\033[36m"
YELLOW="\033[33m"
RESET="\033[0m"

phase() {
  echo -e "\n${BOLD}${CYAN}◆ PHASE: $1${RESET}"
}

ui_state() {
  echo -e "  ${BLUE}[UI]${RESET} $1"
}

echo -e "${BOLD}AgentMesh Live Updates Demo${RESET}"
echo -e "${DIM}Watch localhost:3000/dashboard while this script runs${RESET}"
echo ""

# Verify server
echo -e "${DIM}Verifying dev server...${RESET}"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/dashboard")
if [ "$STATUS" != "200" ]; then
  echo "Error: Dev server not responding on $BASE_URL"
  exit 1
fi
echo -e "${GREEN}✓${RESET} Dev server running"

# Show initial state
phase "IDLE STATE"
echo "  Fetching current agents..."
curl -s "$BASE_URL/api/agents" | python3 -c "
import sys, json
agents = json.load(sys.stdin)
for a in agents:
    print(f\"  Agent: {a['name']} | Status: {a['status']} | Reputation: {a['reputation']}\")
"
ui_state "All 3 agent cards show green 'idle' badges"
ui_state "Task Input is empty, ready for input"
ui_state "Coordination Panel shows 'No active task'"

echo -e "\n${YELLOW}Press Enter to submit a task...${RESET}"
read -r

# Submit task
phase "TASK SUBMISSION"
echo "  Submitting: 'Analyze top DeFi protocols on Base for yield opportunities'"
TASK=$(curl -s -X POST "$BASE_URL/api/tasks" \
  -H "Content-Type: application/json" \
  -d '{"description":"Analyze top DeFi protocols on Base for yield opportunities"}')
TASK_ID=$(echo "$TASK" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
echo -e "  ${GREEN}✓${RESET} Task ID: $TASK_ID"
ui_state "Task Input shows 'Submitting...' state briefly"
ui_state "New task appears in Coordination Panel"

# Poll through phases
phase "DECOMPOSITION"
ui_state "Task status badge: 'decomposing' (yellow)"
ui_state "Task Flow shows 3 subtasks appearing:"
ui_state "  1. Scout: data discovery"
ui_state "  2. Analyst: data analysis + risk evaluation"
ui_state "  3. Executor: strategy execution"
ui_state "Activity Log: 'Task decomposed into 3 subtasks'"

PREV_STATUS=""
POLL_COUNT=0
MAX_POLLS=30

while [ $POLL_COUNT -lt $MAX_POLLS ]; do
  sleep 1
  POLL_COUNT=$((POLL_COUNT + 1))

  TASK_DATA=$(curl -s "$BASE_URL/api/tasks/$TASK_ID" 2>/dev/null || echo '{"status":"polling"}')
  CURRENT_STATUS=$(echo "$TASK_DATA" | python3 -c "import sys,json; print(json.load(sys.stdin).get('status','unknown'))" 2>/dev/null || echo "polling")

  if [ "$CURRENT_STATUS" != "$PREV_STATUS" ]; then
    case "$CURRENT_STATUS" in
      "decomposing")
        phase "DECOMPOSITION IN PROGRESS"
        ui_state "Subtask list populating in Task Flow"
        ;;
      "bidding")
        phase "AGENT MATCHING"
        ui_state "Agent cards flash yellow 'working' badges"
        ui_state "Task Flow shows agents being assigned to subtasks"
        ui_state "Activity Log: 'Scout assigned to data discovery'"
        ui_state "Activity Log: 'Analyst assigned to risk evaluation'"
        ui_state "Activity Log: 'Executor assigned to strategy execution'"
        ;;
      "executing")
        phase "EXECUTION"
        ui_state "All agent cards show yellow 'working' status"
        ui_state "Task Flow subtasks show 'executing' badges"
        ui_state "Activity Log: real-time entries as each agent works"
        ui_state "Receipt Chain: new ERC-8004 receipts appearing with tx hashes"
        ;;
      "complete")
        phase "COMPLETION"
        ui_state "Agent cards return to green 'idle' status"
        ui_state "Task status badge: 'complete' (green)"
        ui_state "All subtasks show green checkmarks"
        ui_state "Receipt Chain: full chain of 6 receipts visible"
        ui_state "Activity Log: 'Task completed successfully'"
        echo -e "\n  ${GREEN}✓ Task completed in ${POLL_COUNT}s${RESET}"
        break
        ;;
    esac
    PREV_STATUS="$CURRENT_STATUS"
  fi

  echo -e "  ${DIM}[${POLL_COUNT}s] status=$CURRENT_STATUS${RESET}"
done

# Show final receipts
echo ""
phase "RECEIPT CHAIN (ERC-8004)"
curl -s "$BASE_URL/api/receipts" | python3 -c "
import sys, json
from datetime import datetime
receipts = json.load(sys.stdin)
print(f'  Total receipts: {len(receipts)}')
for r in receipts[:8]:
    ts = datetime.fromtimestamp(r['timestamp']/1000).strftime('%H:%M:%S')
    print(f\"  [{ts}] {r['actionType']:25s} agent={r['agentId'][:15]}... input={r['inputHash'][:18]}...\")
"

echo -e "\n${BOLD}${GREEN}✓ Live Updates Demo Complete${RESET}"
echo -e "${DIM}Every update came from real API calls. The dashboard polls the server"
echo -e "and updates all components in real-time as coordination progresses.${RESET}"
