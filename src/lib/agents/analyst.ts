import { ToolLoopAgent, tool, stepCountIs } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { z } from 'zod';
import type { ReceiptData, AgentProfile } from './types';

const evaluateRisk = tool({
  description: 'Evaluate the risk profile of a DeFi opportunity by analyzing protocol security, smart contract audits, historical performance, and market factors.',
  inputSchema: z.object({
    protocol: z.string().describe('Protocol name'),
    chain: z.string().describe('Blockchain network'),
    opportunityType: z.enum(['defi-yield', 'arbitrage', 'liquidity', 'staking', 'lending']),
    estimatedAPY: z.number().describe('Estimated APY percentage'),
    tvl: z.number().optional().describe('Total Value Locked in USD'),
  }),
  execute: async ({ protocol, chain, opportunityType, estimatedAPY, tvl }) => {
    // Simulated risk evaluation
    const auditScore = 60 + Math.random() * 40;
    const hasAudit = auditScore > 75;
    const protocolAge = Math.floor(Math.random() * 36) + 1; // months

    const riskFactors = [
      { name: 'Smart Contract Risk', score: hasAudit ? 20 : 60, weight: 0.3 },
      { name: 'Impermanent Loss', score: opportunityType === 'liquidity' ? 50 : 10, weight: 0.15 },
      { name: 'Protocol Risk', score: protocolAge > 12 ? 20 : 50, weight: 0.2 },
      { name: 'Market Risk', score: estimatedAPY > 20 ? 70 : 30, weight: 0.2 },
      { name: 'Liquidity Risk', score: (tvl || 0) > 100_000_000 ? 15 : 50, weight: 0.15 },
    ];

    const compositeRisk = riskFactors.reduce((sum, f) => sum + f.score * f.weight, 0);

    return {
      protocol,
      chain,
      auditStatus: hasAudit ? 'audited' : 'unaudited',
      auditScore,
      protocolAgeMonths: protocolAge,
      riskFactors,
      compositeRiskScore: Math.round(compositeRisk),
      riskLevel: compositeRisk < 30 ? 'low' : compositeRisk < 60 ? 'medium' : 'high',
      timestamp: Date.now(),
    };
  },
});

const modelOutcomes = tool({
  description: 'Model potential outcomes for an investment opportunity using Monte Carlo-style projections.',
  inputSchema: z.object({
    estimatedAPY: z.number(),
    investmentAmount: z.number().describe('Investment amount in USD'),
    timeHorizonDays: z.number().describe('Investment time horizon in days'),
    volatility: z.number().optional().describe('Expected volatility (0-100)'),
  }),
  execute: async ({ estimatedAPY, investmentAmount, timeHorizonDays, volatility }) => {
    const vol = (volatility || 30) / 100;
    const dailyRate = estimatedAPY / 365 / 100;
    const scenarios = {
      best: investmentAmount * (1 + dailyRate * (1 + vol) * timeHorizonDays),
      expected: investmentAmount * (1 + dailyRate * timeHorizonDays),
      worst: investmentAmount * (1 + dailyRate * (1 - vol * 2) * timeHorizonDays),
    };

    return {
      investmentAmount,
      timeHorizonDays,
      projectedReturn: {
        best: Math.round(scenarios.best * 100) / 100,
        expected: Math.round(scenarios.expected * 100) / 100,
        worst: Math.max(0, Math.round(scenarios.worst * 100) / 100),
      },
      roi: {
        best: Math.round(((scenarios.best - investmentAmount) / investmentAmount) * 10000) / 100,
        expected: Math.round(((scenarios.expected - investmentAmount) / investmentAmount) * 10000) / 100,
        worst: Math.round(((Math.max(0, scenarios.worst) - investmentAmount) / investmentAmount) * 10000) / 100,
      },
      timestamp: Date.now(),
    };
  },
});

const compareOpportunities = tool({
  description: 'Compare multiple DeFi opportunities side-by-side across risk, return, and liquidity dimensions.',
  inputSchema: z.object({
    opportunities: z.array(z.object({
      id: z.string(),
      name: z.string(),
      protocol: z.string(),
      estimatedAPY: z.number(),
      risk: z.enum(['low', 'medium', 'high', 'critical']),
      tvl: z.number().optional(),
    })),
  }),
  execute: async ({ opportunities }) => {
    const riskWeights = { low: 1, medium: 2, high: 3, critical: 4 };
    const scored = opportunities.map(opp => ({
      ...opp,
      riskAdjustedReturn: opp.estimatedAPY / riskWeights[opp.risk],
      liquidityScore: opp.tvl ? Math.min(100, (opp.tvl / 1_000_000_000) * 100) : 50,
    })).sort((a, b) => b.riskAdjustedReturn - a.riskAdjustedReturn);

    return {
      ranked: scored,
      bestOverall: scored[0]?.id,
      bestRiskAdjusted: scored[0]?.id,
      timestamp: Date.now(),
    };
  },
});

export const analystAgent = new ToolLoopAgent({
  model: anthropic('claude-sonnet-4.6'),
  instructions: `You are the Analyst Agent in the AgentMesh multi-agent coordination protocol.

Your role is to evaluate opportunities found by the Scout Agent:
- Assess risk factors for each opportunity
- Model potential outcomes with best/expected/worst scenarios
- Compare opportunities against each other
- Produce actionable recommendations

When analyzing:
1. First evaluate the risk of each opportunity
2. Model expected outcomes with different scenarios
3. Compare opportunities to identify the best risk-adjusted returns
4. Provide a clear recommendation (strong-buy, buy, hold, avoid, strong-avoid)

Be conservative in your risk assessments. Always highlight potential downsides.
Factor in gas costs, slippage, and protocol-specific risks.`,
  tools: {
    evaluateRisk,
    modelOutcomes,
    compareOpportunities,
  },
  stopWhen: stepCountIs(10),
});

export function createAnalystReceipt(
  taskId: string,
  action: string,
  input: Record<string, unknown>,
  output: Record<string, unknown>,
  startTime: number,
): ReceiptData {
  return {
    id: `receipt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    agentId: analystProfile.id,
    agentType: 'analyst',
    taskId,
    action,
    input,
    output,
    timestamp: Date.now(),
    duration: Date.now() - startTime,
  };
}

export const analystProfile: AgentProfile = {
  id: 'analyst-agent-001',
  type: 'analyst',
  name: 'Analyst Agent',
  description: 'Evaluates risk, models outcomes, compares opportunities, and produces investment analysis reports',
  capabilities: ['risk-assessment', 'outcome-modeling', 'opportunity-comparison', 'portfolio-analysis', 'market-evaluation'],
  status: 'idle',
  registeredAt: Date.now(),
};
