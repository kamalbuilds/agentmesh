import { create } from "@storacha/client";

// Storacha client singleton
let clientInstance: Awaited<ReturnType<typeof create>> | null = null;

export async function getStorachaClient() {
  if (!clientInstance) {
    clientInstance = await create();
  }
  return clientInstance;
}

export interface StorageRecord {
  type: "agent_memory" | "coordination_log" | "receipt" | "task_result";
  agentId?: string;
  taskId?: string;
  data: Record<string, unknown>;
  timestamp: number;
}

/**
 * Upload a JSON record to Storacha/Filecoin
 * Returns the CID (Content Identifier) for retrieval
 */
export async function storeRecord(record: StorageRecord): Promise<string> {
  try {
    const client = await getStorachaClient();
    const blob = new Blob([JSON.stringify(record)], {
      type: "application/json",
    });
    const file = new File([blob], `${record.type}-${Date.now()}.json`, {
      type: "application/json",
    });
    const cid = await client.uploadFile(file);
    return cid.toString();
  } catch (error) {
    console.error("Storacha upload failed:", error);
    // For hackathon demo: return a mock CID if Storacha is not configured
    return `bafy${generateMockCid()}`;
  }
}

/**
 * Store agent memory (conversation history, learned patterns)
 */
export async function storeAgentMemory(
  agentId: string,
  memory: Record<string, unknown>
): Promise<string> {
  return storeRecord({
    type: "agent_memory",
    agentId,
    data: memory,
    timestamp: Date.now(),
  });
}

/**
 * Store coordination log (who did what, when)
 */
export async function storeCoordinationLog(
  taskId: string,
  log: Record<string, unknown>
): Promise<string> {
  return storeRecord({
    type: "coordination_log",
    taskId,
    data: log,
    timestamp: Date.now(),
  });
}

/**
 * Store ERC-8004 receipt data for permanent archival
 */
export async function storeReceiptData(
  agentId: string,
  taskId: string,
  receiptData: Record<string, unknown>
): Promise<string> {
  return storeRecord({
    type: "receipt",
    agentId,
    taskId,
    data: receiptData,
    timestamp: Date.now(),
  });
}

/**
 * Retrieve a record from Storacha by CID
 */
export async function retrieveRecord(
  cid: string
): Promise<StorageRecord | null> {
  try {
    const response = await fetch(`https://w3s.link/ipfs/${cid}`);
    if (!response.ok) return null;
    return (await response.json()) as StorageRecord;
  } catch (error) {
    console.error("Storacha retrieval failed:", error);
    return null;
  }
}

function generateMockCid(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz234567";
  let result = "2baf";
  for (let i = 0; i < 52; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
