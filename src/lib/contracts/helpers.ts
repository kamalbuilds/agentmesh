import {
  createPublicClient,
  createWalletClient,
  http,
  custom,
  type Address,
  type Hash,
  type PublicClient,
  type WalletClient,
} from "viem";
import { baseSepolia, CONTRACT_ADDRESSES } from "./config";
import { AGENT_RECEIPT_ABI, AGENT_REGISTRY_ABI } from "./abis";

// ─── Clients ─────────────────────────────────────────────────────────────────

export function getPublicClient(): PublicClient {
  return createPublicClient({
    chain: baseSepolia,
    transport: http(),
  });
}

export function getWalletClient(account: Address): WalletClient {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    throw new Error("No wallet provider found");
  }
  return createWalletClient({
    account,
    chain: baseSepolia,
    transport: custom((window as any).ethereum),
  });
}

// ─── Receipt Contract Helpers ────────────────────────────────────────────────

export interface ReceiptParams {
  agentId: Address;
  taskId: Hash;
  actionType: string;
  inputHash: Hash;
  outputHash: Hash;
  metadata: `0x${string}`;
}

export interface Receipt {
  agentId: Address;
  taskId: Hash;
  actionType: string;
  inputHash: Hash;
  outputHash: Hash;
  timestamp: bigint;
  metadata: `0x${string}`;
}

export async function mintReceipt(
  walletClient: WalletClient,
  params: ReceiptParams
): Promise<Hash> {
  return walletClient.writeContract({
    address: CONTRACT_ADDRESSES.agentReceipt,
    abi: AGENT_RECEIPT_ABI,
    functionName: "mintReceipt",
    args: [
      params.agentId,
      params.taskId,
      params.actionType,
      params.inputHash,
      params.outputHash,
      params.metadata,
    ],
  } as any);
}

export async function getReceipt(
  publicClient: PublicClient,
  tokenId: bigint
): Promise<Receipt> {
  const result = await publicClient.readContract({
    address: CONTRACT_ADDRESSES.agentReceipt,
    abi: AGENT_RECEIPT_ABI,
    functionName: "getReceipt",
    args: [tokenId],
  });
  const r = result as any;
  return {
    agentId: r.agentId ?? r[0],
    taskId: r.taskId ?? r[1],
    actionType: r.actionType ?? r[2],
    inputHash: r.inputHash ?? r[3],
    outputHash: r.outputHash ?? r[4],
    timestamp: r.timestamp ?? r[5],
    metadata: r.metadata ?? r[6],
  };
}

export async function getTaskReceipts(
  publicClient: PublicClient,
  taskId: Hash
): Promise<bigint[]> {
  return publicClient.readContract({
    address: CONTRACT_ADDRESSES.agentReceipt,
    abi: AGENT_RECEIPT_ABI,
    functionName: "getTaskReceipts",
    args: [taskId],
  }) as Promise<bigint[]>;
}

export async function getAgentReceipts(
  publicClient: PublicClient,
  agentId: Address
): Promise<bigint[]> {
  return publicClient.readContract({
    address: CONTRACT_ADDRESSES.agentReceipt,
    abi: AGENT_RECEIPT_ABI,
    functionName: "getAgentReceipts",
    args: [agentId],
  }) as Promise<bigint[]>;
}

export async function totalReceipts(publicClient: PublicClient): Promise<bigint> {
  return publicClient.readContract({
    address: CONTRACT_ADDRESSES.agentReceipt,
    abi: AGENT_RECEIPT_ABI,
    functionName: "totalReceipts",
  }) as Promise<bigint>;
}

// ─── Registry Contract Helpers ───────────────────────────────────────────────

export interface RegisterAgentParams {
  agentId: Address;
  name: string;
  capabilities: string[];
}

export interface AgentInfo {
  name: string;
  owner: Address;
  capabilities: string[];
  reputationScore: bigint;
  taskCount: bigint;
  registeredAt: bigint;
  active: boolean;
}

export async function registerAgent(
  walletClient: WalletClient,
  params: RegisterAgentParams
): Promise<Hash> {
  return walletClient.writeContract({
    address: CONTRACT_ADDRESSES.agentRegistry,
    abi: AGENT_REGISTRY_ABI,
    functionName: "registerAgent",
    args: [params.agentId, params.name, params.capabilities],
  } as any);
}

export async function getAgent(
  publicClient: PublicClient,
  agentId: Address
): Promise<AgentInfo> {
  const result = await publicClient.readContract({
    address: CONTRACT_ADDRESSES.agentRegistry,
    abi: AGENT_REGISTRY_ABI,
    functionName: "getAgent",
    args: [agentId],
  });
  const r = result as any[];
  return {
    name: r[0],
    owner: r[1],
    capabilities: r[2],
    reputationScore: r[3],
    taskCount: r[4],
    registeredAt: r[5],
    active: r[6],
  };
}

export async function getAgentsByCapability(
  publicClient: PublicClient,
  capability: string
): Promise<Address[]> {
  return publicClient.readContract({
    address: CONTRACT_ADDRESSES.agentRegistry,
    abi: AGENT_REGISTRY_ABI,
    functionName: "getAgentsByCapability",
    args: [capability],
  }) as Promise<Address[]>;
}

export async function recordTaskCompletion(
  walletClient: WalletClient,
  agentId: Address
): Promise<Hash> {
  return walletClient.writeContract({
    address: CONTRACT_ADDRESSES.agentRegistry,
    abi: AGENT_REGISTRY_ABI,
    functionName: "recordTaskCompletion",
    args: [agentId],
  } as any);
}

export async function totalAgents(publicClient: PublicClient): Promise<bigint> {
  return publicClient.readContract({
    address: CONTRACT_ADDRESSES.agentRegistry,
    abi: AGENT_REGISTRY_ABI,
    functionName: "totalAgents",
  }) as Promise<bigint>;
}

// ─── Utility ─────────────────────────────────────────────────────────────────

export function hashData(data: string): Hash {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(data);
  let hash = "0x";
  for (let i = 0; i < 32; i++) {
    hash += (bytes[i % bytes.length] ^ (i * 7)).toString(16).padStart(2, "0");
  }
  return hash as Hash;
}

export function encodeMetadata(obj: Record<string, unknown>): `0x${string}` {
  const json = JSON.stringify(obj);
  const encoder = new TextEncoder();
  const bytes = encoder.encode(json);
  let hex = "0x";
  for (const b of bytes) {
    hex += b.toString(16).padStart(2, "0");
  }
  return hex as `0x${string}`;
}
