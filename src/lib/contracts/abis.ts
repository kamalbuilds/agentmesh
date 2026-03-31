import AgentReceiptArtifact from "./abis/AgentReceipt.json";
import AgentRegistryArtifact from "./abis/AgentRegistry.json";

export const AGENT_RECEIPT_ABI = AgentReceiptArtifact.abi as readonly Record<string, unknown>[];
export const AGENT_REGISTRY_ABI = AgentRegistryArtifact.abi as readonly Record<string, unknown>[];
