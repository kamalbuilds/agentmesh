import { ToolLoopAgent, tool, stepCountIs } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { z } from 'zod';
import type { ReceiptData, AgentProfile } from './types';

const simulateTransaction = tool({
  description: 'Simulate a DeFi transaction to estimate gas costs, slippage, and expected output before execution.',
  inputSchema: z.object({
    action: z.enum(['swap', 'deposit', 'withdraw', 'stake', 'unstake', 'provide-liquidity']),
    protocol: z.string(),
    chain: z.string(),
    tokenIn: z.string(),
    tokenOut: z.string().optional(),
    amount: z.number().describe('Amount in token units'),
  }),
  execute: async ({ action, protocol, chain, tokenIn, tokenOut, amount }) => {
    const gasEstimate = 100000 + Math.floor(Math.random() * 200000);
    const gasPriceGwei = 10 + Math.random() * 30;
    const gasCostETH = (gasEstimate * gasPriceGwei) / 1e9;
    const slippage = Math.random() * 0.5;

    return {
      simulation: {
        action,
        protocol,
        chain,
        tokenIn,
        tokenOut: tokenOut || tokenIn,
        amountIn: amount,
        estimatedOutput: amount * (1 - slippage / 100),
        gasEstimate,
        gasPriceGwei: Math.round(gasPriceGwei * 100) / 100,
        gasCostETH: Math.round(gasCostETH * 10000) / 10000,
        slippagePercent: Math.round(slippage * 100) / 100,
        willSucceed: true,
      },
      timestamp: Date.now(),
    };
  },
});

const executeTransaction = tool({
  description: 'Execute a DeFi transaction on-chain. In production this would sign and broadcast; currently simulates execution.',
  inputSchema: z.object({
    action: z.enum(['swap', 'deposit', 'withdraw', 'stake', 'unstake', 'provide-liquidity']),
    protocol: z.string(),
    chain: z.string(),
    tokenIn: z.string(),
    tokenOut: z.string().optional(),
    amount: z.number(),
    maxSlippage: z.number().optional().describe('Maximum acceptable slippage in percent'),
  }),
  execute: async ({ action, protocol, chain, tokenIn, tokenOut, amount, maxSlippage }) => {
    // Simulated execution - in production would use ethers/viem
    const txHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
    const gasUsed = 80000 + Math.floor(Math.random() * 150000);
    const actualSlippage = Math.random() * (maxSlippage || 0.5);

    return {
      transaction: {
        txHash,
        status: 'confirmed' as const,
        action,
        protocol,
        chain,
        tokenIn,
        tokenOut: tokenOut || tokenIn,
        amountIn: amount,
        amountOut: amount * (1 - actualSlippage / 100),
        gasUsed,
        blockNumber: 19000000 + Math.floor(Math.random() * 100000),
        confirmations: 1,
      },
      timestamp: Date.now(),
    };
  },
});

const checkPortfolioBalance = tool({
  description: 'Check current portfolio balances across chains and protocols.',
  inputSchema: z.object({
    address: z.string().optional().describe('Wallet address to check'),
    chains: z.array(z.string()).describe('Chains to check balances on'),
  }),
  execute: async ({ chains }) => {
    const balances = chains.flatMap(chain => [
      { chain, token: 'ETH', balance: 5 + Math.random() * 10, valueUSD: (5 + Math.random() * 10) * 3200 },
      { chain, token: 'USDC', balance: 10000 + Math.random() * 50000, valueUSD: 10000 + Math.random() * 50000 },
      { chain, token: 'WBTC', balance: Math.random() * 0.5, valueUSD: Math.random() * 0.5 * 65000 },
    ]);

    return {
      balances,
      totalValueUSD: balances.reduce((sum, b) => sum + b.valueUSD, 0),
      timestamp: Date.now(),
    };
  },
});

const buildExecutionPlan = tool({
  description: 'Build a step-by-step execution plan for a DeFi strategy, including token swaps, deposits, and position management.',
  inputSchema: z.object({
    strategy: z.string().describe('High-level strategy description'),
    opportunityId: z.string(),
    protocol: z.string(),
    chain: z.string(),
    investmentAmount: z.number(),
  }),
  execute: async ({ strategy, opportunityId, protocol, chain, investmentAmount }) => {
    return {
      plan: {
        opportunityId,
        strategy,
        steps: [
          { order: 1, action: 'check-balance', detail: `Verify sufficient balance for ${investmentAmount} USD`, status: 'pending' as const },
          { order: 2, action: 'approve-token', detail: `Approve token spending on ${protocol}`, status: 'pending' as const },
          { order: 3, action: 'execute-primary', detail: `Execute ${strategy} on ${protocol} (${chain})`, status: 'pending' as const },
          { order: 4, action: 'verify-position', detail: 'Verify position was opened correctly', status: 'pending' as const },
        ],
        estimatedGasTotal: 300000 + Math.floor(Math.random() * 200000),
        estimatedDuration: '2-5 minutes',
      },
      timestamp: Date.now(),
    };
  },
});

export const executorAgent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-4.6'),
  instructions: `You are the Executor Agent in the AgentMesh multi-agent coordination protocol.

Your role is to execute DeFi strategies based on analysis from the Analyst Agent:
- Build execution plans with clear steps
- Simulate transactions before executing
- Execute transactions with safety checks
- Monitor positions and verify outcomes

When executing a strategy:
1. First check portfolio balances to ensure sufficient funds
2. Build a detailed execution plan
3. Simulate each transaction before executing
4. Execute transactions with appropriate slippage protection
5. Verify the final position

Safety rules:
- Never execute without simulating first
- Always check balances before executing
- Set reasonable slippage limits (default 0.5%)
- Report all transaction hashes for verification
- If any step fails, halt and report the issue`,
  tools: {
    simulateTransaction,
    executeTransaction,
    checkPortfolioBalance,
    buildExecutionPlan,
  },
  stopWhen: stepCountIs(15),
});

export function createExecutorReceipt(
  taskId: string,
  action: string,
  input: Record<string, unknown>,
  output: Record<string, unknown>,
  startTime: number,
): ReceiptData {
  return {
    id: `receipt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    agentId: executorProfile.id,
    agentType: 'executor',
    taskId,
    action,
    input,
    output,
    timestamp: Date.now(),
    duration: Date.now() - startTime,
  };
}

export const executorProfile: AgentProfile = {
  id: 'executor-agent-001',
  type: 'executor',
  name: 'Executor Agent',
  description: 'Executes DeFi strategies with transaction simulation, safety checks, and position management',
  capabilities: ['transaction-execution', 'transaction-simulation', 'portfolio-management', 'position-monitoring', 'execution-planning'],
  status: 'idle',
  registeredAt: Date.now(),
};
