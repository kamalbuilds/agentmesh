/**
 * Lit Protocol PKP (Programmable Key Pair) integration for AgentMesh
 * Each AI agent gets a PKP-managed key pair for identity and signing
 */

export interface AgentPKP {
  publicKey: string;
  ethAddress: string;
  tokenId: string;
}

// In-memory PKP store for hackathon demo
const agentPKPs = new Map<string, AgentPKP>();

// Pre-generated demo PKPs for the 3 agents
const DEMO_PKPS: Record<string, AgentPKP> = {
  scout: {
    publicKey:
      "0x04a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0",
    ethAddress: "0x1a2B3c4D5e6F7a8B9c0D1e2F3a4B5c6D7e8F9a0B",
    tokenId: "1001",
  },
  analyst: {
    publicKey:
      "0x04b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2",
    ethAddress: "0x2b3C4d5E6f7A8b9C0d1E2f3A4b5C6d7E8f9A0b1C",
    tokenId: "1002",
  },
  executor: {
    publicKey:
      "0x04c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3",
    ethAddress: "0x3c4D5e6F7a8B9c0D1e2F3a4B5c6D7e8F9a0B1c2D",
    tokenId: "1003",
  },
};

/**
 * Get or create a PKP for an agent
 * In production: mints a real PKP via Lit Protocol
 * For hackathon: returns pre-generated demo PKPs
 */
export async function getAgentPKP(agentType: string): Promise<AgentPKP> {
  // Check cache
  const cached = agentPKPs.get(agentType);
  if (cached) return cached;

  // Use demo PKPs for hackathon
  const demoPKP = DEMO_PKPS[agentType];
  if (demoPKP) {
    agentPKPs.set(agentType, demoPKP);
    return demoPKP;
  }

  // For unknown agent types, generate a placeholder
  const pkp: AgentPKP = {
    publicKey: `0x04${generateRandomHex(128)}`,
    ethAddress: `0x${generateRandomHex(40)}`,
    tokenId: `${1000 + agentPKPs.size + 1}`,
  };
  agentPKPs.set(agentType, pkp);
  return pkp;
}

/**
 * Sign a message using an agent's PKP
 * In production: uses Lit Actions to sign with the PKP
 * For hackathon: returns a simulated signature
 */
export async function signWithPKP(
  agentType: string,
  message: string
): Promise<string> {
  const pkp = await getAgentPKP(agentType);

  // For hackathon demo: generate a deterministic-looking signature
  const encoder = new TextEncoder();
  const data = encoder.encode(message + pkp.publicKey);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");

  return `0x${hashHex}${"0".repeat(64)}`;
}

/**
 * Verify a signature from an agent's PKP
 */
export async function verifyPKPSignature(
  agentType: string,
  message: string,
  signature: string
): Promise<boolean> {
  // For hackathon demo: re-sign and compare
  const expected = await signWithPKP(agentType, message);
  return signature === expected;
}

/**
 * Get all registered agent PKPs
 */
export function getAllAgentPKPs(): Map<string, AgentPKP> {
  // Ensure demo PKPs are loaded
  for (const [type, pkp] of Object.entries(DEMO_PKPS)) {
    if (!agentPKPs.has(type)) {
      agentPKPs.set(type, pkp);
    }
  }
  return new Map(agentPKPs);
}

function generateRandomHex(length: number): string {
  const chars = "0123456789abcdef";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
