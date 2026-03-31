import type { Agent } from '@/types';
import { getAgentPKP } from '@/lib/lit/pkp';

// In-memory agent registry (mirrors on-chain registry)
const agents = new Map<string, Agent>();

// Default agents pre-registered
const DEFAULT_AGENTS: Agent[] = [
  {
    id: 'scout-agent-001',
    name: 'Scout',
    type: 'scout',
    capabilities: ['defi-scanning', 'market-analysis', 'arbitrage-detection', 'yield-discovery'],
    status: 'idle',
    reputation: 92,
    address: '0x1a2B3c4D5e6F7a8B9c0D1e2F3a4B5c6D7e8F9a0B',
  },
  {
    id: 'analyst-agent-001',
    name: 'Analyst',
    type: 'analyst',
    capabilities: ['risk-evaluation', 'outcome-modeling', 'data-analysis', 'report-generation'],
    status: 'idle',
    reputation: 88,
    address: '0x2b3C4d5E6f7A8b9C0d1E2f3A4b5C6d7E8f9A0b1C',
  },
  {
    id: 'executor-agent-001',
    name: 'Executor',
    type: 'executor',
    capabilities: ['strategy-execution', 'transaction-management', 'on-chain-verification'],
    status: 'idle',
    reputation: 95,
    address: '0x3c4D5e6F7a8B9c0D1e2F3a4B5c6D7e8F9a0B1c2D',
  },
];

let initialized = false;

export async function initializeRegistry() {
  if (initialized) return;
  for (const agent of DEFAULT_AGENTS) {
    const pkp = await getAgentPKP(agent.type);
    agents.set(agent.id, { ...agent, pkpPublicKey: pkp.publicKey });
  }
  initialized = true;
}

export function registerAgent(agent: Agent): void {
  agents.set(agent.id, agent);
}

export function getAgent(id: string): Agent | undefined {
  return agents.get(id);
}

export function getAllAgents(): Agent[] {
  return Array.from(agents.values());
}

export function getAgentsByCapability(capability: string): Agent[] {
  return Array.from(agents.values()).filter(
    (a) => a.capabilities.includes(capability) && a.status !== 'error'
  );
}

export function getAgentsByType(type: Agent['type']): Agent[] {
  return Array.from(agents.values()).filter((a) => a.type === type);
}

export function updateAgentStatus(id: string, status: Agent['status']): void {
  const agent = agents.get(id);
  if (agent) {
    agents.set(id, { ...agent, status });
  }
}

export function updateAgentReputation(id: string, delta: number): void {
  const agent = agents.get(id);
  if (agent) {
    const newRep = Math.max(0, Math.min(100, agent.reputation + delta));
    agents.set(id, { ...agent, reputation: newRep });
  }
}
