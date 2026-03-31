export type TaskStatus =
  | 'pending'
  | 'decomposing'
  | 'matching'
  | 'bidding'
  | 'assigned'
  | 'in-progress'
  | 'completed'
  | 'failed';

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Task {
  id: string;
  parentId?: string;
  title: string;
  description: string;
  requiredCapabilities: string[];
  priority: TaskPriority;
  status: TaskStatus;
  assignedAgent?: string;
  subtasks: SubTask[];
  result?: Record<string, unknown>;
  receipts: string[]; // receipt IDs
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
}

export interface SubTask {
  id: string;
  parentTaskId: string;
  title: string;
  description: string;
  agentType: 'scout' | 'analyst' | 'executor';
  requiredCapabilities: string[];
  status: TaskStatus;
  assignedAgent?: string;
  order: number;
  dependencies: string[]; // other subtask IDs that must complete first
  result?: Record<string, unknown>;
  receiptId?: string;
}

export interface AgentBid {
  agentId: string;
  taskId: string;
  confidence: number; // 0-100
  estimatedDuration: number; // ms
  capabilities: string[];
  timestamp: number;
}

export interface CoordinationMessage {
  id: string;
  type: 'task-created' | 'task-decomposed' | 'bid-submitted' | 'agent-assigned' | 'subtask-started' | 'subtask-completed' | 'task-completed' | 'task-failed';
  taskId: string;
  agentId?: string;
  payload: Record<string, unknown>;
  timestamp: number;
}

export interface CoordinationLog {
  taskId: string;
  messages: CoordinationMessage[];
  startedAt: number;
  completedAt?: number;
}
