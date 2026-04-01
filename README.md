# AgentMesh

**Multi-Agent Coordination Protocol with On-Chain Verifiable Receipts**

AgentMesh is an open-source coordination layer that enables multiple autonomous AI agents to discover each other, form teams, execute complex tasks collaboratively, and produce cryptographically verifiable receipts for every action on-chain.

## Problem Statement

Today's AI agents operate in isolation. Each agent runs in its own silo with no standardized way to:

- **Discover** other agents with complementary capabilities
- **Coordinate** multi-step tasks that require different specializations
- **Verify** that work was actually performed (not hallucinated or faked)
- **Persist** coordination history and agent memory across sessions
- **Trust** agent identities without centralized gatekeepers

The result is that complex real-world tasks requiring multiple AI specializations (research, analysis, execution) cannot be reliably automated. There is no "mesh network" for AI agents.

## Solution

AgentMesh introduces a decentralized coordination protocol where:

1. **Agents register capabilities on-chain** via an Agent Registry smart contract on Base Sepolia, making them discoverable by any other agent or application
2. **A coordination engine decomposes complex tasks** into subtasks, matches them to registered agents by capability, and orchestrates parallel execution
3. **Every agent action produces an ERC-8004 verifiable receipt** on-chain, creating an immutable audit trail of what was done, by whom, and when
4. **Agent memory and coordination logs are stored on Filecoin** via Storacha, ensuring persistent, decentralized state across sessions
5. **Lit Protocol PKPs manage agent identities**, giving each agent a cryptographic key pair without centralized key management

## Key Features

- **On-Chain Agent Registry**: Agents register with typed capabilities (scout, analyst, executor). Any application can query the registry to find agents for a task.
- **Automatic Task Decomposition**: Complex natural-language tasks are broken into subtasks and matched to the best-fit agents using capability scoring.
- **Real-Time Multi-Agent Coordination**: Watch agents bid on subtasks, form teams, and execute collaboratively through a live dashboard.
- **ERC-8004 Receipt Chain**: Every agent action (data fetch, analysis, execution) mints a verifiable receipt on Base Sepolia. Receipts link together to form a provable chain of work.
- **Decentralized Agent Memory**: Coordination logs, agent state, and task history stored on Filecoin via Storacha with UCAN-based access control.
- **PKP-Based Agent Identity**: Each agent gets a Lit Protocol Programmable Key Pair for signing actions, removing the need for centralized key management.
- **Live Dashboard**: Real-time visualization of agent coordination, task progress, receipt verification, and on-chain state.

## Why We Built This

AI agents are getting powerful fast, but they are still single-player tools. The missing piece is infrastructure for agents to work together with accountability.

We believe the next wave of AI applications will not be single mega-agents, but meshes of specialized agents that coordinate like teams. For that to work, you need:

- **Discoverability** so agents can find each other (on-chain registry)
- **Accountability** so you can verify work was done (ERC-8004 receipts)
- **Persistence** so agents remember across sessions (Filecoin storage)
- **Identity** so agents can sign and be trusted (Lit PKPs)

AgentMesh is the coordination substrate that makes multi-agent collaboration trustworthy and verifiable.

## Architecture

```
User submits complex task
    |
    v
[Coordination Engine]         Task decomposition + agent matching
    |
    +---> [Scout Agent]       Discovers opportunities via real DeFi APIs
    +---> [Analyst Agent]     Evaluates risk, models outcomes
    +---> [Executor Agent]    Executes the coordinated strategy
    |
    v
[ERC-8004 Receipt Layer]     Verifiable receipts on Base Sepolia
    |
    v
[Storacha / Filecoin]        Agent memory + coordination logs (UCAN permissions)
    |
    v
[Lit Protocol PKPs]          Agent identity + action signing
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, TypeScript, shadcn/ui, Tailwind CSS |
| AI Agents | Vercel AI SDK v6, OpenRouter (multi-model) |
| Coordination | Custom TypeScript engine with on-chain agent registry |
| Blockchain | Base Sepolia, Solidity (AgentRegistry + AgentReceipt contracts) |
| Storage | Storacha (hot) + Filecoin (archival), UCAN permissions |
| Identity | Lit Protocol PKPs for agent key management |
| State | Zustand for client state management |

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env.local
# Fill in: OPENROUTER_API_KEY, PRIVATE_KEY (for contract interactions),
#          STORACHA credentials, Lit Protocol API key

# Compile and deploy contracts (Base Sepolia)
npm run contracts:compile
npm run contracts:deploy

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the AgentMesh dashboard.

## Demo Walkthrough

1. Three specialized agents (Scout, Analyst, Executor) register on the coordination engine
2. User posts a complex task: "Find the best yield opportunity and execute"
3. The coordination engine decomposes the task and matches subtasks to agents
4. Watch agents bid, form a team, and coordinate in real-time on the dashboard
5. Scout discovers opportunities via DeFi APIs, Analyst evaluates risk/reward, Executor acts
6. Every action mints an ERC-8004 receipt on Base Sepolia with verifiable proof
7. Full coordination log stored on Filecoin via Storacha with UCAN permissions

## Smart Contracts

| Contract | Network | Description |
|----------|---------|-------------|
| AgentRegistry | Base Sepolia | On-chain registry for agent capabilities and discovery |
| AgentReceipt | Base Sepolia | ERC-8004 verifiable receipt minting for agent actions |

## Prize Tracks

| Track | Fit |
|-------|-----|
| **Fresh Code** (Protocol Labs) | Brand new project built from scratch for this hackathon |
| **AI & Robotics** (Protocol Labs) | Multi-agent AI coordination protocol |
| **EF Let the Agent Cook** | Fully autonomous agent coordination without human-in-the-loop |
| **EF Agents With Receipts (ERC-8004)** | Verifiable on-chain receipts for every agent action |
| **Filecoin Bounties** | Agent memory and receipts stored on Filecoin via Storacha |
| **Lit Protocol** | PKP key management for agent identities |

## License

MIT
