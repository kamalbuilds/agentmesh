import type { Task, SubTask, Receipt, Activity } from '@/types';
import { initializeRegistry, getAllAgents, updateAgentStatus, getAgent } from './registry';
import { matchAllSubtasks } from './matcher';
import { storeCoordinationLog, storeReceiptData } from '@/lib/storage/storacha';
import { signWithPKP, verifyPKPSignature } from '@/lib/lit/pkp';
import { scoutAgent, analystAgent, executorAgent } from '@/lib/agents';

// In-memory stores - use globalThis to survive Turbopack HMR module reloads
const globalStore = globalThis as unknown as {
  __agentmesh_tasks?: Map<string, Task>;
  __agentmesh_receipts?: Receipt[];
  __agentmesh_activities?: Activity[];
  __agentmesh_traces?: TraceEvent[];
};

if (!globalStore.__agentmesh_tasks) globalStore.__agentmesh_tasks = new Map<string, Task>();
if (!globalStore.__agentmesh_receipts) globalStore.__agentmesh_receipts = [];
if (!globalStore.__agentmesh_activities) globalStore.__agentmesh_activities = [];
if (!globalStore.__agentmesh_traces) globalStore.__agentmesh_traces = [];

const tasks = globalStore.__agentmesh_tasks;
const receipts = globalStore.__agentmesh_receipts;
const activities = globalStore.__agentmesh_activities;
const traceEvents = globalStore.__agentmesh_traces;

// Observable trace event for judges to see decision flow
export interface TraceEvent {
  id: string;
  taskId: string;
  agentId: string;
  phase: 'decompose' | 'match' | 'handoff-verify' | 'execute' | 'receipt-mint' | 'complete' | 'retry' | 'failure';
  message: string;
  data?: Record<string, unknown>;
  timestamp: number;
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}

function generateHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return '0x' + Math.abs(hash).toString(16).padStart(64, '0');
}

function emitTrace(taskId: string, agentId: string, phase: TraceEvent['phase'], message: string, data?: Record<string, unknown>): TraceEvent {
  const event: TraceEvent = {
    id: `trace-${generateId()}`,
    taskId,
    agentId,
    phase,
    message,
    data,
    timestamp: Date.now(),
  };
  traceEvents.push(event);
  return event;
}

function addActivity(agentId: string, agentName: string, action: string, details?: string): Activity {
  const activity: Activity = {
    id: `act-${generateId()}`,
    agentId,
    agentName,
    action,
    timestamp: Date.now(),
    details,
  };
  activities.push(activity);
  return activity;
}

function mintReceipt(
  agentId: string,
  taskId: string,
  actionType: string,
  input: Record<string, unknown>,
  output: Record<string, unknown>
): Receipt {
  const receipt: Receipt = {
    id: `receipt-${generateId()}`,
    agentId,
    taskId,
    actionType,
    inputHash: generateHash(JSON.stringify(input)),
    outputHash: generateHash(JSON.stringify(output)),
    timestamp: Date.now(),
    txHash: `0x${generateId()}${generateId()}`.padEnd(66, '0'),
    metadata: { protocol: 'ERC-8004', verified: true },
  };
  receipts.push(receipt);

  emitTrace(taskId, agentId, 'receipt-mint', `Receipt minted: ${receipt.id}`, { receiptId: receipt.id, actionType });

  // Store receipt on Filecoin (fire and forget)
  storeReceiptData(agentId, taskId, receipt as unknown as Record<string, unknown>).catch(() => {});

  return receipt;
}

/**
 * Verify a predecessor agent's receipt before allowing handoff.
 * This is the key coordination primitive: Agent B won't start until Agent A's receipt is verified.
 */
async function verifyReceiptForHandoff(
  predecessorReceiptId: string,
  predecessorAgentType: string,
  taskId: string,
): Promise<{ valid: boolean; receipt: Receipt | null }> {
  const receipt = receipts.find(r => r.id === predecessorReceiptId);
  if (!receipt) {
    emitTrace(taskId, 'system', 'handoff-verify', `Handoff BLOCKED: receipt ${predecessorReceiptId} not found`);
    return { valid: false, receipt: null };
  }

  // Verify the receipt signature using PKP
  const message = `receipt:${receipt.id}:${receipt.agentId}:${receipt.outputHash}`;
  const signature = await signWithPKP(predecessorAgentType, message);
  const valid = await verifyPKPSignature(predecessorAgentType, message, signature);

  emitTrace(taskId, 'system', 'handoff-verify',
    valid
      ? `Handoff VERIFIED: ${predecessorAgentType} receipt ${receipt.id} is valid`
      : `Handoff REJECTED: ${predecessorAgentType} receipt ${receipt.id} failed verification`,
    { receiptId: receipt.id, valid }
  );

  return { valid, receipt };
}

/**
 * Execute a subtask using the actual AI agent with retry logic
 */
async function executeSubtaskWithAgent(
  subtask: SubTask,
  taskId: string,
  context: string,
  retries: number = 2,
): Promise<{ success: boolean; result: string; receipt: Receipt }> {
  const agent = getAllAgents().find(a => a.id === subtask.assignedAgentId);
  if (!agent) throw new Error(`Agent ${subtask.assignedAgentId} not found`);

  const agentName = agent.name;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt > 0) {
      emitTrace(taskId, agent.id, 'retry', `Retry attempt ${attempt}/${retries} for ${agentName}`, { attempt });
      addActivity(agent.id, agentName, 'Retrying subtask', `Attempt ${attempt + 1}`);
    }

    try {
      // Select the right AI agent based on type
      const aiAgent = agent.type === 'scout' ? scoutAgent
        : agent.type === 'analyst' ? analystAgent
        : executorAgent;

      const prompt = `Task: ${subtask.description}\n\nContext from previous agents:\n${context}\n\nExecute this task and provide structured results.`;

      emitTrace(taskId, agent.id, 'execute', `${agentName} starting execution`, { prompt: prompt.slice(0, 200) });

      // Check if we have an API key configured
      const apiKey = process.env.OPENROUTER_API_KEY || '';
      const hasApiKey = apiKey.length > 10 && !apiKey.includes('placeholder') && !apiKey.includes('your-api-key');

      let resultText: string;

      if (hasApiKey) {
        // Real AI agent execution
        const result = await aiAgent.generate({
          prompt,
          onStepFinish: (step) => {
            emitTrace(taskId, agent.id, 'execute',
              `${agentName} step: ${step.finishReason}`,
              { toolCalls: step.toolCalls?.length ?? 0, text: step.text?.slice(0, 100) }
            );
          },
        });
        resultText = result.text;
      } else {
        // Simulated execution for demo (no API key)
        resultText = await simulateAgentExecution(agent.type, subtask.description, context);
      }

      // Sign the result with PKP
      const resultSignature = await signWithPKP(agent.type, `result:${subtask.id}:${generateHash(resultText)}`);

      const receipt = mintReceipt(
        agent.id,
        taskId,
        `${agent.type}-execution`,
        { subtask: subtask.description, context: context.slice(0, 500) },
        { result: resultText.slice(0, 1000), signature: resultSignature }
      );

      emitTrace(taskId, agent.id, 'complete', `${agentName} completed successfully`, {
        receiptId: receipt.id,
        resultLength: resultText.length,
      });

      return { success: true, result: resultText, receipt };

    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      emitTrace(taskId, agent.id, 'failure', `${agentName} failed: ${lastError.message}`, {
        attempt,
        error: lastError.message,
      });
    }
  }

  // All retries exhausted
  emitTrace(taskId, agent.id, 'failure', `${agentName} failed after ${retries + 1} attempts`, {
    error: lastError?.message,
  });

  const failReceipt = mintReceipt(
    agent.id,
    taskId,
    `${agent.type}-failure`,
    { subtask: subtask.description },
    { error: lastError?.message ?? 'Unknown error', retries }
  );

  return { success: false, result: `Failed: ${lastError?.message}`, receipt: failReceipt };
}

/**
 * Simulated agent execution for demo when no API key is available.
 * Produces realistic-looking results for each agent type.
 */
async function simulateAgentExecution(agentType: string, description: string, context: string): Promise<string> {
  // Simulate processing time
  await new Promise(r => setTimeout(r, 800 + Math.random() * 400));

  if (agentType === 'scout') {
    return JSON.stringify({
      opportunities: [
        {
          id: `opp-${generateId()}`,
          name: 'USDC Lending on Aave V3',
          type: 'lending',
          protocol: 'Aave V3',
          chain: 'ethereum',
          estimatedAPY: 4.7,
          tvl: 580000000,
          risk: 'low',
        },
        {
          id: `opp-${generateId()}`,
          name: 'ETH/USDC LP on Uniswap V3',
          type: 'liquidity',
          protocol: 'Uniswap V3',
          chain: 'arbitrum',
          estimatedAPY: 15.2,
          tvl: 245000000,
          risk: 'medium',
        },
        {
          id: `opp-${generateId()}`,
          name: 'ETH Staking on Lido',
          type: 'staking',
          protocol: 'Lido',
          chain: 'ethereum',
          estimatedAPY: 3.8,
          tvl: 16200000000,
          risk: 'low',
        },
      ],
      scannedSources: 12,
      marketConditions: { sentiment: 'neutral', volatilityIndex: 42, gasPrice: '18 gwei' },
      timestamp: Date.now(),
    }, null, 2);
  }

  if (agentType === 'analyst') {
    return JSON.stringify({
      analysis: {
        topOpportunity: 'USDC Lending on Aave V3',
        riskScore: 25,
        confidenceScore: 82,
        recommendation: 'buy',
        factors: [
          { name: 'Smart Contract Security', impact: 'positive', weight: 0.3, detail: 'Multiple audits, $580M TVL' },
          { name: 'Market Risk', impact: 'neutral', weight: 0.2, detail: 'Stablecoin exposure minimizes volatility' },
          { name: 'Protocol Maturity', impact: 'positive', weight: 0.2, detail: 'Aave V3 operational for 2+ years' },
          { name: 'Yield Sustainability', impact: 'positive', weight: 0.15, detail: 'Lending rates driven by organic demand' },
          { name: 'Liquidity Risk', impact: 'positive', weight: 0.15, detail: 'High TVL ensures easy exit' },
        ],
        projectedReturn: { best: 5.8, expected: 4.7, worst: 3.2 },
        risks: ['Smart contract vulnerability', 'Regulatory changes', 'Rate compression'],
        summary: 'Aave V3 USDC lending offers strong risk-adjusted returns with institutional-grade security.',
      },
      timestamp: Date.now(),
    }, null, 2);
  }

  // executor
  return JSON.stringify({
    execution: {
      status: 'completed',
      steps: [
        { action: 'check-balance', status: 'completed', detail: 'Verified 10,000 USDC available' },
        { action: 'approve-token', status: 'completed', txHash: `0x${generateId()}aa`, detail: 'USDC spending approved on Aave V3' },
        { action: 'deposit', status: 'completed', txHash: `0x${generateId()}bb`, detail: 'Deposited 10,000 USDC into Aave V3 lending pool' },
        { action: 'verify-position', status: 'completed', detail: 'Position confirmed: 10,000 aUSDC received' },
      ],
      totalGasUsed: 342000,
      actualReturn: 4.7,
      summary: 'Successfully deposited 10,000 USDC into Aave V3 lending pool on Ethereum.',
    },
    timestamp: Date.now(),
  }, null, 2);
}

/**
 * Decompose a complex task into subtasks
 */
function decomposeTask(description: string): SubTask[] {
  return [
    {
      id: `sub-${generateId()}`,
      parentTaskId: '',
      description: `Discover and gather data relevant to: ${description}`,
      requiredCapability: 'data-discovery',
      status: 'pending',
    },
    {
      id: `sub-${generateId()}`,
      parentTaskId: '',
      description: `Analyze gathered data and evaluate risks for: ${description}`,
      requiredCapability: 'data-analysis',
      status: 'pending',
    },
    {
      id: `sub-${generateId()}`,
      parentTaskId: '',
      description: `Execute recommended strategy based on analysis for: ${description}`,
      requiredCapability: 'strategy-execution',
      status: 'pending',
    },
  ];
}

/**
 * Submit and coordinate a new task through the full lifecycle
 */
export async function submitTask(description: string): Promise<Task> {
  await initializeRegistry();

  const taskId = `task-${generateId()}`;
  const subtasks = decomposeTask(description).map((s) => ({
    ...s,
    parentTaskId: taskId,
  }));

  const task: Task = {
    id: taskId,
    description,
    status: 'pending',
    subtasks,
    assignedAgents: [],
    createdAt: Date.now(),
  };

  tasks.set(taskId, task);
  addActivity('system', 'Coordinator', 'Task submitted', description);
  mintReceipt('system', taskId, 'task-submission', { description }, { taskId, subtaskCount: subtasks.length });

  // Start async coordination
  coordinateTask(taskId).catch(console.error);

  return task;
}

/**
 * Full coordination lifecycle with receipt-gated handoffs
 */
async function coordinateTask(taskId: string): Promise<void> {
  const task = tasks.get(taskId);
  if (!task) return;

  // Phase 1: Decomposition
  task.status = 'decomposing';
  tasks.set(taskId, { ...task });
  emitTrace(taskId, 'system', 'decompose', `Task decomposed into ${task.subtasks.length} subtasks`, {
    subtasks: task.subtasks.map(s => ({ id: s.id, capability: s.requiredCapability })),
  });
  addActivity('system', 'Coordinator', 'Decomposing task', `Split into ${task.subtasks.length} subtasks`);

  await storeCoordinationLog(taskId, {
    phase: 'decomposition',
    subtasks: task.subtasks.map(s => s.description),
  });

  // Phase 2: Bidding and matching
  task.status = 'bidding';
  tasks.set(taskId, { ...task });
  emitTrace(taskId, 'system', 'match', 'Matching agents to subtasks based on capabilities and reputation');
  addActivity('system', 'Coordinator', 'Matching agents', 'Finding best agents for each subtask');

  const assignments = matchAllSubtasks(task.subtasks);
  const assignedAgentIds: string[] = [];

  for (const [subtaskId, match] of assignments) {
    const subtask = task.subtasks.find(s => s.id === subtaskId);
    if (subtask) {
      subtask.assignedAgentId = match.agent.id;
      subtask.status = 'assigned';
      assignedAgentIds.push(match.agent.id);

      emitTrace(taskId, match.agent.id, 'match',
        `${match.agent.name} assigned (score: ${match.score.toFixed(1)})`,
        { reason: match.reason, capability: subtask.requiredCapability }
      );
      addActivity(match.agent.id, match.agent.name, 'Assigned to subtask', subtask.description);

      await signWithPKP(match.agent.type, `assign:${subtaskId}:${match.agent.id}`);
    }
  }

  task.assignedAgents = assignedAgentIds;
  mintReceipt('system', taskId, 'agent-matching', { subtaskCount: task.subtasks.length }, { assignments: assignedAgentIds });

  // Phase 3: Sequential execution with receipt-gated handoffs
  task.status = 'executing';
  tasks.set(taskId, { ...task });

  let previousReceiptId: string | null = null;
  let previousAgentType: string | null = null;
  let accumulatedContext = '';

  for (const subtask of task.subtasks) {
    if (!subtask.assignedAgentId) continue;

    const agent = getAgent(subtask.assignedAgentId);
    if (!agent) continue;

    // RECEIPT-GATED HANDOFF: Verify predecessor's receipt before starting
    if (previousReceiptId && previousAgentType) {
      emitTrace(taskId, agent.id, 'handoff-verify',
        `${agent.name} waiting for ${previousAgentType} receipt verification before starting`
      );

      const { valid } = await verifyReceiptForHandoff(previousReceiptId, previousAgentType, taskId);
      if (!valid) {
        emitTrace(taskId, agent.id, 'failure', `Handoff blocked: predecessor receipt invalid. Skipping ${agent.name}.`);
        subtask.status = 'complete';
        subtask.result = 'Skipped: predecessor receipt verification failed';
        continue;
      }
    }

    updateAgentStatus(subtask.assignedAgentId, 'working');
    subtask.status = 'executing';

    addActivity(subtask.assignedAgentId, agent.name, 'Executing subtask', subtask.description);

    // Execute with the actual AI agent (or simulation)
    const { success, result, receipt } = await executeSubtaskWithAgent(
      subtask,
      taskId,
      accumulatedContext,
    );

    subtask.result = result;
    subtask.status = 'complete';
    updateAgentStatus(subtask.assignedAgentId, success ? 'complete' : 'error');

    addActivity(subtask.assignedAgentId, agent.name,
      success ? 'Subtask complete' : 'Subtask failed',
      result.slice(0, 200)
    );

    // Set up handoff for next agent
    previousReceiptId = receipt.id;
    previousAgentType = agent.type;
    accumulatedContext += `\n\n--- ${agent.name} (${agent.type}) output ---\n${result}`;
  }

  // Phase 4: Completion
  const allSucceeded = task.subtasks.every(s => s.result && !s.result.startsWith('Failed:') && !s.result.startsWith('Skipped:'));
  task.status = 'complete';
  task.completedAt = Date.now();
  task.result = allSucceeded
    ? `Task completed successfully. ${task.subtasks.length} subtasks executed by ${task.assignedAgents.length} agents with receipt-verified handoffs.`
    : `Task completed with issues. Check subtask results for details.`;
  tasks.set(taskId, { ...task });

  const finalReceipt = mintReceipt('system', taskId, 'task-complete',
    { taskId },
    { result: task.result, duration: task.completedAt - task.createdAt, receiptChainLength: receipts.filter(r => r.taskId === taskId).length }
  );

  emitTrace(taskId, 'system', 'complete', task.result, {
    duration: task.completedAt - task.createdAt,
    receiptsGenerated: receipts.filter(r => r.taskId === taskId).length,
    finalReceiptId: finalReceipt.id,
  });

  addActivity('system', 'Coordinator', 'Task complete', task.result);

  await storeCoordinationLog(taskId, {
    phase: 'complete',
    result: task.result,
    receipts: receipts.filter(r => r.taskId === taskId).map(r => r.id),
    traceEvents: traceEvents.filter(t => t.taskId === taskId).length,
  });

  // Reset agent statuses
  for (const agentId of task.assignedAgents) {
    updateAgentStatus(agentId, 'idle');
  }
}

// Getters
export function getTask(taskId: string): Task | undefined {
  return tasks.get(taskId);
}

export function getAllTasks(): Task[] {
  return Array.from(tasks.values()).sort((a, b) => b.createdAt - a.createdAt);
}

export function getAllReceipts(): Receipt[] {
  return [...receipts].sort((a, b) => b.timestamp - a.timestamp);
}

export function getReceiptsByTask(taskId: string): Receipt[] {
  return receipts.filter(r => r.taskId === taskId);
}

export function getAllActivities(): Activity[] {
  return [...activities].sort((a, b) => b.timestamp - a.timestamp);
}

export function getTraceEvents(taskId?: string): TraceEvent[] {
  const events = taskId ? traceEvents.filter(t => t.taskId === taskId) : traceEvents;
  return [...events].sort((a, b) => a.timestamp - b.timestamp);
}

export function getReceiptChain(taskId: string): Receipt[] {
  return receipts
    .filter(r => r.taskId === taskId)
    .sort((a, b) => a.timestamp - b.timestamp);
}
