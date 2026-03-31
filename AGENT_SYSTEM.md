# AgentMesh: Multi-Agent Coordination System

## Overview

AgentMesh is a complete multi-agent system for DeFi opportunity discovery and execution. The system features a 3-tier agent architecture with automated coordination, receipt-based verification, and on-chain proof anchoring.

## Architecture

### 1. Agent Tier

Three specialized agent types work together:

#### Scout Agent (`src/lib/agents/scout.ts`)
- **Role**: Discovers and gathers market data
- **Capabilities**: 
  - DeFi protocol scanning
  - Market condition analysis
  - Arbitrage opportunity detection
  - Cross-chain yield discovery
- **Tools**: Uses AI SDK with Claude Sonnet 4.6
- **Output**: Structured list of opportunities with APY, TVL, and risk levels

#### Analyst Agent (`src/lib/agents/analyst.ts`)
- **Role**: Evaluates risk and models outcomes
- **Capabilities**:
  - Risk assessment and scoring
  - Outcome projection (best/expected/worst scenarios)
  - Opportunity comparison
  - Portfolio analysis
- **Tools**: Monte Carlo simulations, factor analysis
- **Output**: Investment recommendation with confidence score

#### Executor Agent (`src/lib/agents/executor.ts`)
- **Role**: Executes DeFi strategies safely
- **Capabilities**:
  - Transaction simulation
  - Position management
  - Execution planning
  - Gas optimization
- **Safety Features**: Pre-execution simulation, slippage protection
- **Output**: Execution confirmation with on-chain proof

### 2. Coordination System

The coordination engine (`src/lib/coordination/engine.ts`) orchestrates the multi-agent workflow:

#### 4-Phase Lifecycle

**Phase 1: Decomposition**
- Task is broken into subtasks matching agent capabilities
- Coordination log stored to Filecoin

**Phase 2: Matching**
- Agent matcher (`src/lib/coordination/matcher.ts`) selects best agents
- PKP signing for non-repudiation
- Agent assignment receipts created

**Phase 3: Execution**
- Subtasks executed sequentially by assigned agents
- Each action generates cryptographic receipt
- Results stored on Filecoin via Storacha

**Phase 4: Completion**
- Task marked complete with results aggregated
- Final receipt anchored (ready for ERC-8004 on-chain)
- Agent statuses reset

### 3. Receipt & Verification

Receipt structure (`src/lib/agents/types.ts`):
```typescript
{
  id: string;
  agentId: string;
  agentType: 'scout' | 'analyst' | 'executor';
  taskId: string;
  action: string;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  timestamp: number;
  duration: number;
  gasEstimate?: number;
  parentReceiptId?: string;
}
```

- Input/Output hashing for tamper-proof verification
- Storacha (Filecoin) storage for permanent archival
- ERC-8004 receipt standard for on-chain anchoring

## API Endpoints

### Tasks API
```
POST /api/tasks
- Request: { description: string }
- Response: { id, status, subtasks[], assignedAgents[] }

GET /api/tasks
- Response: Task[]

GET /api/tasks/[id]
- Response: Full task with subtasks and results
```

### Agents API
```
GET /api/agents
- Response: AgentProfile[]
```

### Receipts API
```
GET /api/receipts
- Response: Receipt[]

GET /api/receipts?taskId=...
- Response: Receipts for specific task
```

### Activities API
```
GET /api/activities
- Response: Activity[] (chronological)
```

## Agent Types & Schemas

### Scout Output
```typescript
{
  opportunities: [{
    id: string;
    name: string;
    type: 'defi-yield' | 'arbitrage' | 'liquidity' | 'staking' | 'lending';
    protocol: string;
    chain: string;
    estimatedAPY: number;
    tvl?: number;
    risk: 'low' | 'medium' | 'high' | 'critical';
  }];
  scannedSources: number;
  timestamp: number;
}
```

### Analyst Output
```typescript
{
  analysis: {
    opportunityId: string;
    riskScore: 0-100;
    confidenceScore: 0-100;
    recommendation: 'strong-buy' | 'buy' | 'hold' | 'avoid' | 'strong-avoid';
    factors: [{ name, impact, weight, detail }];
    projectedReturn: { best, expected, worst };
    risks: string[];
    summary: string;
  };
  timestamp: number;
}
```

### Executor Output
```typescript
{
  execution: {
    opportunityId: string;
    status: 'planned' | 'executing' | 'completed' | 'failed' | 'cancelled';
    steps: [{ action, status, txHash?, detail }];
    totalGasUsed?: number;
    actualReturn?: number;
    summary: string;
  };
  timestamp: number;
}
```

## Running the System

### Development
```bash
npm run dev
# Server runs on http://localhost:3000
```

### Example Workflow

1. **Submit Task**
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"description": "Find and execute the best Ethereum yield farming strategy"}'
```

2. **Monitor Task**
```bash
curl http://localhost:3000/api/tasks/[taskId]
```

3. **View Activities**
```bash
curl http://localhost:3000/api/activities
```

4. **Check Receipts**
```bash
curl http://localhost:3000/api/receipts?taskId=[taskId]
```

## Key Features

- **Fully Typed**: Zod schemas for all agent outputs and receipts
- **Deterministic**: Each task execution is repeatable with same inputs
- **Transparent**: Complete activity log and receipt audit trail
- **Scalable**: Agent matching supports adding new agent types
- **Verifiable**: Receipts with input/output hashing and Storacha archival
- **Non-Repudiable**: PKP signatures on agent assignments
- **Gas-Aware**: Executor estimates and tracks gas costs

## Future Enhancements

1. **On-Chain Anchoring**: Post receipt hashes to smart contract
2. **Multi-Chain**: Support for cross-chain strategy execution
3. **Portfolio Optimization**: Agent collaboration for portfolio rebalancing
4. **Reputation System**: Agent reputation scoring based on accuracy
5. **Real-time Updates**: WebSocket support for live task tracking

## Storage Integration

- **Storacha/Filecoin**: Permanent coordination logs and receipts
- **Lit Protocol**: PKP signing for non-repudiation
- **In-Memory**: Task and activity state (production: use Redis)

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **AI**: Claude Sonnet 4.6 via Anthropic SDK
- **Storage**: Storacha, Filecoin
- **Signing**: Lit Protocol PKP
- **Type Safety**: TypeScript, Zod
- **State**: Zustand (store.ts)
- **Blockchain**: viem, ethers
