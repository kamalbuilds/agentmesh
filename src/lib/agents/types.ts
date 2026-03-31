import { z } from 'zod';

// ERC-8004 Receipt data structure
export const ReceiptDataSchema = z.object({
  id: z.string(),
  agentId: z.string(),
  agentType: z.enum(['scout', 'analyst', 'executor']),
  taskId: z.string(),
  action: z.string(),
  input: z.record(z.string(), z.any()),
  output: z.record(z.string(), z.any()),
  timestamp: z.number(),
  duration: z.number(), // ms
  gasEstimate: z.number().optional(),
  parentReceiptId: z.string().optional(),
});

export type ReceiptData = z.infer<typeof ReceiptDataSchema>;

// Agent capability descriptors
export interface AgentCapability {
  name: string;
  description: string;
  inputSchema: z.ZodTypeAny;
}

export interface AgentProfile {
  id: string;
  type: 'scout' | 'analyst' | 'executor';
  name: string;
  description: string;
  capabilities: string[];
  status: 'idle' | 'busy' | 'offline';
  registeredAt: number;
}

// Agent action result with receipt
export interface AgentActionResult {
  success: boolean;
  data: Record<string, unknown>;
  receipt: ReceiptData;
}

// Structured output schemas for each agent
export const ScoutOutputSchema = z.object({
  opportunities: z.array(z.object({
    id: z.string(),
    name: z.string(),
    type: z.enum(['defi-yield', 'arbitrage', 'liquidity', 'staking', 'lending']),
    protocol: z.string(),
    chain: z.string(),
    estimatedAPY: z.number(),
    tvl: z.number().optional(),
    risk: z.enum(['low', 'medium', 'high', 'critical']),
    url: z.string().optional(),
    metadata: z.record(z.string(), z.any()).optional(),
  })),
  scannedSources: z.number(),
  timestamp: z.number(),
});

export type ScoutOutput = z.infer<typeof ScoutOutputSchema>;

export const AnalystOutputSchema = z.object({
  analysis: z.object({
    opportunityId: z.string(),
    riskScore: z.number().min(0).max(100),
    confidenceScore: z.number().min(0).max(100),
    recommendation: z.enum(['strong-buy', 'buy', 'hold', 'avoid', 'strong-avoid']),
    factors: z.array(z.object({
      name: z.string(),
      impact: z.enum(['positive', 'negative', 'neutral']),
      weight: z.number(),
      detail: z.string(),
    })),
    projectedReturn: z.object({
      best: z.number(),
      expected: z.number(),
      worst: z.number(),
    }),
    risks: z.array(z.string()),
    summary: z.string(),
  }),
  timestamp: z.number(),
});

export type AnalystOutput = z.infer<typeof AnalystOutputSchema>;

export const ExecutorOutputSchema = z.object({
  execution: z.object({
    opportunityId: z.string(),
    status: z.enum(['planned', 'executing', 'completed', 'failed', 'cancelled']),
    steps: z.array(z.object({
      action: z.string(),
      status: z.enum(['pending', 'completed', 'failed', 'skipped']),
      txHash: z.string().optional(),
      detail: z.string(),
    })),
    totalGasUsed: z.number().optional(),
    actualReturn: z.number().optional(),
    summary: z.string(),
  }),
  timestamp: z.number(),
});

export type ExecutorOutput = z.infer<typeof ExecutorOutputSchema>;
