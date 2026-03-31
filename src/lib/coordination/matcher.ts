import type { Agent, SubTask } from '@/types';
import { getAgentsByCapability, getAllAgents } from './registry';

interface MatchResult {
  agent: Agent;
  score: number;
  reason: string;
}

/**
 * Match the best agent for a subtask based on capabilities and reputation
 */
export function matchAgentToSubtask(subtask: SubTask): MatchResult | null {
  const allAgents = getAllAgents();
  const candidates: MatchResult[] = [];

  for (const agent of allAgents) {
    if (agent.status === 'working' || agent.status === 'error') continue;

    // Check capability match
    const capabilityMatch = agent.capabilities.some(
      (cap) =>
        subtask.requiredCapability.includes(cap) ||
        cap.includes(subtask.requiredCapability)
    );

    // Check type match (scout tasks go to scout, etc.)
    const typeMatch = matchTypeToCapability(agent.type, subtask.requiredCapability);

    if (capabilityMatch || typeMatch) {
      const capScore = capabilityMatch ? 40 : 0;
      const typeScore = typeMatch ? 30 : 0;
      const repScore = (agent.reputation / 100) * 30;
      const totalScore = capScore + typeScore + repScore;

      candidates.push({
        agent,
        score: totalScore,
        reason: `capability:${capabilityMatch} type:${typeMatch} rep:${agent.reputation}`,
      });
    }
  }

  if (candidates.length === 0) return null;

  // Return highest scoring agent
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0];
}

function matchTypeToCapability(type: Agent['type'], capability: string): boolean {
  const typeCapabilities: Record<string, string[]> = {
    scout: ['discovery', 'search', 'scan', 'gather', 'find', 'data-discovery', 'defi-scanning', 'market'],
    analyst: ['analysis', 'evaluate', 'risk', 'model', 'compare', 'report', 'data-analysis', 'pattern'],
    executor: ['execute', 'transaction', 'verify', 'submit', 'on-chain', 'strategy-execution'],
  };

  const keywords = typeCapabilities[type] || [];
  return keywords.some((kw) => capability.toLowerCase().includes(kw));
}

/**
 * Match all subtasks to agents, returning assignments
 */
export function matchAllSubtasks(
  subtasks: SubTask[]
): Map<string, MatchResult> {
  const assignments = new Map<string, MatchResult>();
  const usedAgents = new Set<string>();

  // Sort subtasks by specificity of required capability (more specific first)
  const sorted = [...subtasks].sort(
    (a, b) => b.requiredCapability.length - a.requiredCapability.length
  );

  for (const subtask of sorted) {
    const match = matchAgentToSubtask(subtask);
    if (match && !usedAgents.has(match.agent.id)) {
      assignments.set(subtask.id, match);
      usedAgents.add(match.agent.id);
    }
  }

  return assignments;
}
