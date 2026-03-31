# AgentMesh

**Multi-Agent Coordination Protocol with Verifiable Receipts**

AgentMesh is a coordination layer where multiple AI agents discover each other, form teams, coordinate complex tasks, and produce ERC-8004 verifiable receipts for every action. Agent memory and coordination logs are stored on Filecoin via Storacha, and Lit Protocol PKPs manage agent key pairs.

## How It Works

1. **Agents Register**: Specialized AI agents (Scout, Analyst, Executor) register their capabilities on-chain
2. **Tasks Decompose**: Complex tasks are broken into subtasks matched to agent capabilities
3. **Agents Coordinate**: Agents bid on subtasks, form teams, and execute collaboratively
4. **Receipts Verify**: Every agent action produces an ERC-8004 receipt on Base Sepolia
5. **Memory Persists**: All coordination logs and agent memory stored on Filecoin via Storacha

## Architecture

```
User submits complex task
    |
    v
[Coordination Engine]         Task decomposition + agent matching
    |
    +---> [Scout Agent]       Discovers opportunities, gathers data
    +---> [Analyst Agent]     Evaluates risk, models outcomes
    +---> [Executor Agent]    Executes the coordinated strategy
    |
    v
[ERC-8004 Receipt Layer]     Verifiable receipts on Base Sepolia
    |
    v
[Storacha / Filecoin]        Agent memory + coordination logs
    |
    v
[Lit Protocol PKPs]          Agent identity key management
```

## Tech Stack

- **Frontend**: Next.js, TypeScript, shadcn/ui, Tailwind CSS
- **AI Agents**: Vercel AI SDK v6, Claude (Anthropic)
- **Coordination**: Custom TypeScript engine with on-chain agent registry
- **Blockchain**: Base Sepolia, ERC-8004 receipt contracts
- **Storage**: Storacha (hot storage) + Filecoin (archival) with UCAN permissions
- **Identity**: Lit Protocol PKPs for agent key management
- **State**: Zustand for client state management

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env.local
# Add your ANTHROPIC_API_KEY

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the AgentMesh dashboard.

## Prize Tracks

- **Fresh Code** (Protocol Labs): Brand new project built from scratch
- **AI & Robotics** (Protocol Labs): Multi-agent AI coordination protocol
- **EF Let the Agent Cook**: Fully autonomous agent coordination
- **EF Agents With Receipts (ERC-8004)**: Verifiable receipts for every agent action
- **Filecoin Bounties**: Agent memory and receipts stored on Filecoin via Storacha
- **Lit Protocol**: PKP key management for agent identities
- **Community Vote**: Interactive multi-agent coordination demo

## Demo

1. Three specialized agents register on the coordination engine
2. User posts a complex task: "Find the best yield opportunity and execute"
3. Watch agents bid, form a team, and coordinate in real-time
4. Scout discovers opportunities, Analyst evaluates, Executor acts
5. ERC-8004 receipt chain proves every agent's contribution
6. Storacha-stored coordination logs with UCAN permissions

## License

MIT
