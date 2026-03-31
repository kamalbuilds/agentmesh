export interface Agent {
  id: string;
  name: string;
  type: 'scout' | 'analyst' | 'executor';
  capabilities: string[];
  status: 'idle' | 'working' | 'complete' | 'error';
  reputation: number;
  address: string;
  pkpPublicKey?: string;
}

export interface Task {
  id: string;
  description: string;
  status: 'pending' | 'decomposing' | 'bidding' | 'executing' | 'complete';
  subtasks: SubTask[];
  assignedAgents: string[];
  createdAt: number;
  completedAt?: number;
  result?: string;
}

export interface SubTask {
  id: string;
  parentTaskId: string;
  description: string;
  requiredCapability: string;
  assignedAgentId?: string;
  status: 'pending' | 'assigned' | 'executing' | 'complete';
  result?: string;
}

export interface Receipt {
  id: string;
  agentId: string;
  taskId: string;
  actionType: string;
  inputHash: string;
  outputHash: string;
  timestamp: number;
  txHash?: string;
  storachaCid?: string;
  metadata: Record<string, unknown>;
}

export interface Activity {
  id: string;
  agentId: string;
  agentName: string;
  action: string;
  timestamp: number;
  details?: string;
}

export interface CoordinationMessage {
  from: string;
  to: string;
  type: 'task_assignment' | 'result' | 'bid' | 'status_update';
  payload: unknown;
  timestamp: number;
}

export type AgentType = 'scout' | 'analyst' | 'executor';
export type TaskStatus = Task['status'];
export type SubTaskStatus = SubTask['status'];
export type AgentStatus = Agent['status'];
