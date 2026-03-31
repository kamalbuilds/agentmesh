import { ToolLoopAgent, tool, stepCountIs } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { z } from 'zod';
import type { ReceiptData, AgentProfile } from './types';

// Scout agent tools
const scanDefiProtocols = tool({
  description: 'Scan DeFi protocols for yield opportunities across chains. Returns available pools, vaults, and staking options with estimated APY.',
  inputSchema: z.object({
    chains: z.array(z.string()).describe('Blockchain networks to scan (e.g., ethereum, polygon, arbitrum)'),
    minAPY: z.number().optional().describe('Minimum APY threshold to filter results'),
    protocols: z.array(z.string()).optional().describe('Specific protocols to scan (e.g., aave, compound, uniswap)'),
  }),
  execute: async ({ chains, minAPY, protocols }) => {
    // Simulated DeFi scanning - in production would call real APIs
    const opportunities = chains.flatMap(chain => [
      {
        id: `${chain}-aave-usdc-${Date.now()}`,
        name: `USDC Lending on Aave`,
        type: 'lending' as const,
        protocol: 'Aave V3',
        chain,
        estimatedAPY: 4.2 + Math.random() * 3,
        tvl: 500_000_000 + Math.random() * 200_000_000,
        risk: 'low' as const,
      },
      {
        id: `${chain}-uniswap-eth-usdc-${Date.now()}`,
        name: `ETH/USDC LP on Uniswap`,
        type: 'liquidity' as const,
        protocol: 'Uniswap V3',
        chain,
        estimatedAPY: 12.5 + Math.random() * 8,
        tvl: 200_000_000 + Math.random() * 100_000_000,
        risk: 'medium' as const,
      },
      {
        id: `${chain}-lido-steth-${Date.now()}`,
        name: `ETH Staking on Lido`,
        type: 'staking' as const,
        protocol: 'Lido',
        chain,
        estimatedAPY: 3.5 + Math.random() * 1.5,
        tvl: 15_000_000_000 + Math.random() * 2_000_000_000,
        risk: 'low' as const,
      },
    ]).filter(opp => !minAPY || opp.estimatedAPY >= minAPY)
      .filter(opp => !protocols?.length || protocols.some(p => opp.protocol.toLowerCase().includes(p.toLowerCase())));

    return { opportunities, scannedChains: chains.length, timestamp: Date.now() };
  },
});

const checkMarketConditions = tool({
  description: 'Check current market conditions including gas prices, market sentiment, and volatility indicators.',
  inputSchema: z.object({
    chain: z.string().describe('Chain to check market conditions for'),
    assets: z.array(z.string()).optional().describe('Specific assets to check'),
  }),
  execute: async ({ chain, assets }) => {
    return {
      chain,
      gasPrice: { fast: 25, standard: 15, slow: 8, unit: 'gwei' },
      sentiment: 'neutral' as const,
      volatilityIndex: 35 + Math.random() * 30,
      topMovers: (assets || ['ETH', 'BTC', 'USDC']).map(asset => ({
        asset,
        change24h: (Math.random() - 0.5) * 10,
        volume24h: Math.random() * 1_000_000_000,
      })),
      timestamp: Date.now(),
    };
  },
});

const searchArbitrageOpportunities = tool({
  description: 'Search for cross-protocol or cross-chain arbitrage opportunities.',
  inputSchema: z.object({
    asset: z.string().describe('Asset to find arbitrage for'),
    chains: z.array(z.string()).describe('Chains to compare across'),
  }),
  execute: async ({ asset, chains }) => {
    const prices = chains.map(chain => ({
      chain,
      price: 1 + (Math.random() - 0.5) * 0.02, // simulated price variance
      exchange: ['Uniswap', 'SushiSwap', 'Curve'][Math.floor(Math.random() * 3)],
    }));
    const sorted = [...prices].sort((a, b) => a.price - b.price);
    const spread = sorted.length >= 2
      ? ((sorted[sorted.length - 1].price - sorted[0].price) / sorted[0].price) * 100
      : 0;

    return {
      asset,
      prices,
      bestBuy: sorted[0],
      bestSell: sorted[sorted.length - 1],
      spreadPercent: spread,
      profitable: spread > 0.5,
      timestamp: Date.now(),
    };
  },
});

// Scout agent instance
export const scoutAgent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-4.6'),
  instructions: `You are the Scout Agent in the AgentMesh multi-agent coordination protocol.

Your role is to discover and gather data about opportunities in DeFi, including:
- Yield farming opportunities across protocols
- Liquidity provision options
- Staking rewards
- Arbitrage opportunities
- Market conditions and trends

When given a task:
1. First check market conditions for relevant chains
2. Scan DeFi protocols for opportunities matching the criteria
3. Search for arbitrage if cross-chain activity is relevant
4. Compile findings into a structured report

Always report APY, TVL, risk level, and chain for each opportunity found.
Be thorough but efficient - scan all relevant chains and protocols.`,
  tools: {
    scanDefiProtocols,
    checkMarketConditions,
    searchArbitrageOpportunities,
  },
  stopWhen: stepCountIs(10),
});

// Generate receipt after scout action
export function createScoutReceipt(
  taskId: string,
  action: string,
  input: Record<string, unknown>,
  output: Record<string, unknown>,
  startTime: number,
): ReceiptData {
  return {
    id: `receipt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    agentId: scoutProfile.id,
    agentType: 'scout',
    taskId,
    action,
    input,
    output,
    timestamp: Date.now(),
    duration: Date.now() - startTime,
  };
}

export const scoutProfile: AgentProfile = {
  id: 'scout-agent-001',
  type: 'scout',
  name: 'Scout Agent',
  description: 'Discovers opportunities, gathers market data, and identifies yield sources across DeFi protocols',
  capabilities: ['defi-scanning', 'market-analysis', 'arbitrage-detection', 'yield-discovery', 'cross-chain-search'],
  status: 'idle',
  registeredAt: Date.now(),
};
