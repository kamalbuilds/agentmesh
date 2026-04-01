# AgentMesh Demo Video Script

## Overview
3-minute demo of the AgentMesh multi-agent coordination protocol with verifiable ERC-8004 receipts.

## Pre-requisites
- Dev server running: `npm run dev` (port 3000)
- Terminal with color support
- Two terminal windows: one for scripts, one showing the dashboard

---

## Scene 1: Introduction (30s)

**Show:** Dashboard at `http://localhost:3000` with the agents panel visible.

**Talking points:**
- "AgentMesh is a multi-agent coordination protocol where AI agents collaborate on complex tasks with cryptographic receipts."
- "Every agent action generates an ERC-8004 receipt, creating a verifiable chain of accountability."
- "We have three specialized agents: Scout discovers opportunities, Analyst evaluates risk, and Executor implements strategy."

---

## Scene 2: Registered Agents (20s)

**Run:** `bash demo/demo-task-submission.sh`

**What happens:** Shows the 3 registered agents with capabilities, reputation scores, and addresses.

**Talking points:**
- "Each agent has on-chain identity, capabilities, and a reputation score."
- "The registry mirrors our on-chain AgentRegistry smart contract on Base Sepolia."

**Expected output:**
- Scout (defi-scanning, market-analysis, arbitrage-detection, yield-discovery) - reputation 92
- Analyst (risk-evaluation, outcome-modeling, data-analysis, report-generation) - reputation 88
- Executor (strategy-execution, transaction-management, on-chain-verification) - reputation 95

---

## Scene 3: Task Submission & Decomposition (30s)

**Continuing from Scene 2 script output.**

**What happens:** A complex DeFi task is submitted. The coordination engine decomposes it into 3 subtasks, each matched to the right agent.

**Talking points:**
- "When a complex task comes in, the coordination engine automatically decomposes it into subtasks."
- "Each subtask requires a specific capability. The matcher finds the best agent."
- "Scout handles discovery, Analyst handles evaluation, Executor handles strategy implementation."

**Expected output:**
- Task created with unique ID
- 3 subtasks: data-discovery, data-analysis, strategy-execution
- Each assigned to the correct agent

---

## Scene 4: Live Coordination Flow (45s)

**Run:** `bash demo/demo-coordination-flow.sh`

**What happens:** Submits a new task and polls in real-time, showing status transitions and receipt generation.

**Talking points:**
- "Watch the coordination flow in real-time. The engine manages the full lifecycle."
- "First it decomposes and matches agents. Then executes sequentially with receipt-gated handoffs."
- "Each agent must produce a valid receipt before the next agent can proceed."
- "Scout finds opportunities, Analyst evaluates them, Executor implements the strategy."
- "Six receipts total: submission, matching, and one per agent execution."

**Expected output:**
- Status transitions: DECOMPOSING -> MATCHING -> EXECUTING -> COMPLETE
- Receipt count incrementing: +2, +2, +2 (total 6)
- Final results showing all 3 subtasks complete with real data

---

## Scene 5: ERC-8004 Receipt Chain (45s)

**Run:** `bash demo/demo-receipt-chain.sh`

**What happens:** Submits a task, waits for completion, then shows the full receipt chain with hash verification.

**Talking points:**
- "Every agent action produces an ERC-8004 receipt with input/output hashes and a transaction hash."
- "The receipt chain creates a cryptographic audit trail of the entire coordination."
- "Receipt #1 is task submission, #2 is agent matching, then Scout, Analyst, Executor each get a receipt."
- "These receipts can be anchored on-chain via our AgentReceipt.sol smart contract on Base Sepolia."
- "This is verifiable coordination: you can prove which agent did what, when, and with what inputs."

**Expected output:**
- 6 receipts in the chain
- Each with agent ID, action type, input hash, output hash, tx hash
- Chain integrity verification passing

---

## Scene 6: Dashboard (30s)

**Show:** Switch to browser showing `http://localhost:3000`

**Talking points:**
- "The dashboard shows all of this in real-time: agent status, task progress, receipt chain, and coordination activity."
- "Built with Next.js App Router, Vercel AI SDK v6, and real API integration."
- "AgentMesh: trustless multi-agent coordination with verifiable receipts."

---

## Technical Highlights to Mention

- **AI SDK v6 ToolLoopAgent** for multi-step agent reasoning
- **OpenRouter** for model-agnostic AI (100+ models, single API)
- **ERC-8004 receipts** for cryptographic accountability
- **Receipt-gated handoffs** between agents
- **Base Sepolia** smart contracts (AgentReceipt.sol, AgentRegistry.sol)
- **Storacha/Filecoin** for permanent receipt archival
- **Real coordination**, not simulated delays

## Running the Scripts

```bash
# Start dev server first
npm run dev

# In another terminal:
bash demo/demo-task-submission.sh        # Task decomposition
bash demo/demo-coordination-flow.sh      # Live coordination
bash demo/demo-receipt-chain.sh          # Receipt verification
```
