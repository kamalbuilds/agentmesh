# AgentMesh Demo Video Script

## 1. Problem Statement (30s)

**What to say:**

"Today, AI agents handle real money, make investment decisions, and coordinate complex workflows. But there's a fundamental problem: you can't verify what any agent actually did. Current multi-agent systems have no accountability chain, no proof of work, and no way to audit agent coordination after the fact. If an agent claims it analyzed risk before executing a trade, you just have to trust it. That's not good enough when real value is on the line."

**Key pain points to hit:**
- Agents can't cryptographically prove their work
- No verifiable coordination between agents
- No audit trail for multi-agent pipelines
- Trust is assumed, never verified

## 2. Solution (30s)

**What to say:**

"AgentMesh solves this with receipt-gated multi-agent coordination. Every agent action produces an ERC-8004 receipt, a cryptographic proof stored on-chain and on Filecoin. The next agent in the pipeline can't start until the previous agent's receipt is verified. Scout finds an opportunity, mints a receipt. Analyst can't evaluate until that receipt is confirmed. Executor can't trade until the analysis receipt clears. The result: verifiable, auditable, trustless agent coordination."

## 3. Key Features (30s)

**What to say:**

"Let me walk you through what makes AgentMesh unique:"

- **Receipt-gated handoffs**: Scout, Analyst, Executor form a verified pipeline where each step requires cryptographic proof from the previous
- **ERC-8004 on-chain receipts**: Custom receipt standard deployed on Base Sepolia for permanent, verifiable records
- **Lit Protocol PKP keys**: Each agent has a programmable key pair for signing receipts, no human key management needed
- **Storacha/Filecoin storage**: Full receipt payloads stored on decentralized storage for permanent availability
- **OpenRouter integration**: Model-agnostic AI supporting 100+ models, agents aren't locked to a single provider
- **Real-time dashboard**: Live coordination monitoring with zero mock data

## 4. Why We Built This (15s)

**What to say:**

"As AI agents start managing portfolios, executing trades, and making autonomous decisions, we need cryptographic proof of what each agent did, when, and why. AgentMesh makes multi-agent coordination verifiable and trustworthy. Let me show you how it works."

**Transition:** "Let me show you the dashboard."

---

## Setup Before Recording

1. Start the dev server: `npm run dev` (port 3000)
2. Open browser to `http://localhost:3000`
3. Have a second terminal ready for `demo/demo-live-updates.sh` (optional, for narration cues)
4. Ensure `.env.local` has all required variables (see `.env.example`)

## Demo Flow (Target: 3-4 minutes for dashboard portion)

### Scene 1: Landing Page (30s)

**Navigate to:** `http://localhost:3000`

**What you see:**
- Dark-themed hero page with "AgentMesh" title
- Subtitle: "Multi-Agent Coordination Protocol with Verifiable Receipts"
- 3-step visual: Register, Decompose, Verify
- Tech badges: Base Sepolia, ERC-8004, Filecoin/Storacha, Lit Protocol, AI SDK

**Talking points:**
- "AgentMesh is a protocol for coordinating multiple AI agents with on-chain verifiable receipts."
- "Every agent action produces an ERC-8004 receipt, stored on Filecoin, signed with Lit Protocol PKP keys."
- "This is the coordination layer that makes multi-agent systems accountable and auditable."

**Action:** Click "Launch Dashboard"

### Scene 2: Dashboard Overview (45s)

**Navigate to:** `http://localhost:3000/dashboard`

**What you see:**
- Sidebar navigation (Dashboard, Agents, Tasks, Receipts)
- Task input field at top
- 3 agent cards: Scout, Analyst, Executor
- Each card shows: name, type badge, capabilities, reputation score, status
- Coordination Panel, Task Flow, Activity Log, Receipt Chain sections

**Talking points:**
- "The dashboard shows our 3 registered agents, each with distinct capabilities."
- "Scout discovers opportunities. Analyst evaluates risk. Executor handles on-chain transactions."
- "Every agent has a Lit Protocol PKP key for signing receipts, and reputation scores based on performance."
- Point to agent cards: "These are live from the agent registry, not static data."

### Scene 3: Submit a Task (30s)

**Action:** Click into the task input, type: `Find the best yield opportunity on Base and execute`

**Talking points:**
- "Let's submit a real coordination task. This goes through the full pipeline."
- "The coordination engine will decompose this into subtasks, match agents by capability, and execute."

**Action:** Click "Submit Task" button

### Scene 4: Watch Coordination (60-90s)

**What happens in real-time:**

1. **Decomposition Phase** (first 1-2s)
   - Task status changes to "decomposing"
   - Task Flow section populates with 3 subtasks:
     - Data discovery (Scout)
     - Risk analysis (Analyst)
     - Strategy execution (Executor)
   - Activity Log: "Task decomposed into subtasks"

2. **Agent Matching Phase** (next 1-2s)
   - Agent cards update: status badges change to "working" (yellow)
   - Subtasks show assigned agent names
   - Activity Log: entries for each agent assignment

3. **Execution Phase** (next 2-5s)
   - All agents show "working" status
   - Activity Log fills with real-time entries
   - Receipt Chain starts growing with ERC-8004 receipts
   - Each receipt shows: agent ID, action type, input/output hashes, tx hash

4. **Completion** (final state)
   - Agent cards return to "idle" (green)
   - Task shows "complete" badge
   - All subtasks show completion
   - Full receipt chain visible

**Talking points during coordination:**
- "Watch the agent cards update in real-time as coordination progresses."
- "Each phase produces verifiable receipts, the ERC-8004 standard we built."
- "The receipt chain is growing, each entry is a cryptographic proof of work."
- "Input and output hashes let anyone verify what data went in and what came out."
- "These receipts are stored on Filecoin via Storacha for permanent availability."

### Scene 5: Receipt Chain Deep Dive (30s)

**Focus on:** Receipt Chain section in bottom-right

**What you see:**
- Vertical timeline of receipts
- Each receipt: agent name, action type, input hash, output hash, tx hash
- Hashes displayed in monospace font, truncated with full value on hover
- ERC-8004 badge on each receipt

**Talking points:**
- "Every receipt follows the ERC-8004 standard we designed."
- "Input hash captures what the agent received. Output hash captures what it produced."
- "The tx hash links to the on-chain record on Base Sepolia."
- "This makes agent coordination fully auditable and verifiable."

### Scene 6: Activity Log (15s)

**Focus on:** Activity Log section

**What you see:**
- Scrollable feed of timestamped entries
- Each entry: time, agent name (color-coded), action description
- Entries from all phases of coordination

**Talking points:**
- "The activity log captures every action across all agents in real-time."
- "This is the full audit trail of the coordination session."

## Key Demo Differentiators

When presenting, emphasize these points that set us apart:

1. **Zero mock data.** Everything on screen is live from real API endpoints. No setTimeout simulations, no hardcoded JSON, no Math.random() hashes.

2. **Real coordination pipeline.** Task decomposition, agent matching, and execution all happen server-side through the coordination engine.

3. **Verifiable receipts.** Every agent action produces an ERC-8004 receipt with cryptographic hashes, stored on Filecoin, signed with Lit PKP keys.

4. **Multi-agent architecture.** Three specialized agents (Scout, Analyst, Executor) with distinct capabilities, not one agent pretending to be three.

5. **Real-time updates.** Dashboard polls the server and updates all components as coordination progresses. No page refresh needed.

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Agents show "Connecting..." | Check dev server is running, verify `/api/agents` returns data |
| Task submission fails | Check terminal for API errors, verify coordination engine is initialized |
| Receipts empty | Previous task may not have completed, submit a new one |
| Page blank/white | Clear `.next` cache: `rm -rf .next && npm run dev` |
| Port 3000 in use | Kill existing process: `lsof -ti:3000 \| xargs kill -9` |

## Environment Variables Required

```
# Base Sepolia (smart contracts)
NEXT_PUBLIC_BASE_SEPOLIA_RPC=
DEPLOYER_PRIVATE_KEY=

# Filecoin/Storacha (receipt storage)
STORACHA_SPACE_DID=
STORACHA_AGENT_DID=
STORACHA_AGENT_KEY=

# Lit Protocol (agent PKP keys)
LIT_API_KEY=

# OpenRouter (AI capabilities)
OPENROUTER_API_KEY=
```
