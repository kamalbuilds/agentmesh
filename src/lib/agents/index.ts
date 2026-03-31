// Export all agent profiles and creation functions
export { scoutAgent, scoutProfile, createScoutReceipt } from './scout';
export { analystAgent, analystProfile, createAnalystReceipt } from './analyst';
export { executorAgent, executorProfile, createExecutorReceipt } from './executor';

// Export agent types
export type { AgentProfile, ReceiptData, AgentCapability, AgentActionResult } from './types';
export { ReceiptDataSchema, ScoutOutputSchema, AnalystOutputSchema, ExecutorOutputSchema } from './types';
export type { ScoutOutput, AnalystOutput, ExecutorOutput } from './types';

// Agent manager
import { scoutAgent, scoutProfile } from './scout';
import { analystAgent, analystProfile } from './analyst';
import { executorAgent, executorProfile } from './executor';

const agents = [scoutAgent, analystAgent, executorAgent];
const profiles = [scoutProfile, analystProfile, executorProfile];

export const agentManager = {
  agents,
  profiles,
  getAgentById: (id: string) => profiles.find(p => p.id === id),
  getAgentByType: (type: 'scout' | 'analyst' | 'executor') => profiles.find(p => p.type === type),
  getAllAgents: () => profiles,
  getAgentCapabilities: (id: string) => profiles.find(p => p.id === id)?.capabilities || [],
};
