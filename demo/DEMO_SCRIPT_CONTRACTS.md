# AgentMesh Smart Contracts Demo Script

---

## Problem Statement (~30 seconds)

Current multi-agent AI systems have no accountability. When Agent A delegates work to Agent B, there's no proof that B actually did the work, did it correctly, or did it at all. Off-chain logs can be forged, deleted, or silently altered. There's no verifiable coordination, no audit trail, and no way to build trust between autonomous agents operating across organizations.

**Pain points:**
- Agents can't prove their work to other agents or humans
- No verifiable coordination chain across multi-step workflows
- No on-chain accountability: if something goes wrong, you can't trace what happened
- Centralized orchestrators become single points of failure and trust

---

## Solution (~30 seconds)

**AgentMesh** is an ERC-8004 receipt-gated multi-agent coordination protocol. Every agent action produces a cryptographic receipt minted as an NFT on Base. The next agent in a workflow can't start until the previous agent's receipt is verified on-chain.

This creates a trustless, verifiable, auditable coordination chain: Agent A completes work and mints a receipt with input/output hashes. Agent B reads that receipt, verifies the hashes match, and only then proceeds. Every step is permanently recorded on-chain.

---

## Key Smart Contract Features (~30 seconds)

- **AgentRegistry.sol:** On-chain agent identity. Agents register with a name, capabilities list, and reputation score. Other agents can discover peers by querying capabilities. Reputation updates are gated to the contract owner/coordinator.
- **AgentReceipt.sol (ERC-8004):** Receipt NFTs containing the agent ID, task ID, action type, keccak256 hashes of inputs and outputs, timestamp, and arbitrary metadata bytes. Each receipt is an ERC-721 token, making it composable with existing NFT infrastructure.
- **Receipt-gated execution:** The contract enforces that receipts are immutable once minted. Downstream agents verify receipt existence and hash integrity before proceeding.
- **Deployed on Base Sepolia:** [AgentRegistry](https://sepolia.basescan.org/address/0xb0ddc08a2fb572f8b3824cf15d5aa70e65ba7fd6) | [AgentReceipt](https://sepolia.basescan.org/address/0x3568f7847c312bb3055d9b23a93ac9a9d3add6a1)

---

## Why On-Chain Receipts Matter (~15 seconds)

Off-chain logs can be forged. A database entry saying "Agent completed task" proves nothing. On-chain receipts are immutable, timestamped, and publicly verifiable. Anyone can independently verify that an agent performed specific work with specific inputs and outputs. This is the foundation for trustless multi-agent systems where you don't need to trust any single agent or orchestrator, you verify every step of the coordination chain cryptographically.

---

## Pre-Demo Checklist
- Terminal open with colored output
- Deployer wallet funded (address: `0x83F9d93ddfbaB266bf7c69110dC2F15e8fF3Ad4a`)
- Foundry (`cast`) installed
- `.env` file has `DEPLOYER_PRIVATE_KEY` set

## Contract Addresses (Base Sepolia)
- **AgentRegistry:** [0xb0ddc08a2fb572f8b3824cf15d5aa70e65ba7fd6](https://sepolia.basescan.org/address/0xb0ddc08a2fb572f8b3824cf15d5aa70e65ba7fd6)
- **AgentReceipt (ERC-8004):** [0x3568f7847c312bb3055d9b23a93ac9a9d3add6a1](https://sepolia.basescan.org/address/0x3568f7847c312bb3055d9b23a93ac9a9d3add6a1)

---

## Section 1: Contract Verification (~30 seconds)

**Talking point:** "Let's verify our smart contracts are live on Base Sepolia. These are real deployed contracts, not mocks."

```bash
bash demo/demo-contract-verify.sh
```

**Expected output:**
- Both contracts show bytecode on-chain
- AgentRegistry owner is the deployer
- AgentReceipt is an ERC-721 token named "AgentMesh Receipt" with symbol "AMRX"
- Shows block explorer links for both contracts

**Key point to emphasize:** "Every receipt is an NFT. Verifiable, transferable, composable with other DeFi protocols."

---

## Section 2: Agent Registration (~45 seconds)

**Talking point:** "Before agents can coordinate, they register their capabilities on-chain. This creates a decentralized agent directory."

```bash
bash demo/demo-register-agent.sh
```

**Expected output:**
- Shows deployer balance
- Sends a real `registerAgent` transaction
- TX hash with block explorer link
- Reads back agent data: name "ScoutAgent-Demo", capabilities ["opportunity-scanning", "market-analysis", "risk-assessment"]
- Shows reputation score (starts at 100) and active status

**Key point:** "Any agent can register. Capabilities are queryable on-chain, so agents can discover each other permissionlessly."

**Note:** If re-running, the script detects the agent is already registered and skips the write tx.

---

## Section 3: Minting an ERC-8004 Receipt (~45 seconds)

**Talking point:** "When an agent completes a task, it mints a receipt. This is the core of ERC-8004: verifiable proof that an agent did specific work."

```bash
bash demo/demo-mint-receipt.sh
```

**Expected output:**
- Shows receipt data being prepared: agent ID, task ID (keccak256 hash), action type "opportunity-scan", input/output hashes, JSON metadata
- Sends `mintReceipt` transaction
- TX hash, block number, gas used, status
- Reads back the minted receipt from chain
- Shows NFT owner is the deployer

**Key points:**
- "The input and output are hashed with keccak256. You can verify the agent's work by comparing hashes."
- "Metadata is stored on-chain as bytes, here it's JSON: source, confidence score, number of opportunities found."
- "This receipt is an ERC-721 NFT. Token ID 0, owned by the agent."

---

## Section 4: Querying the Receipt Chain (~30 seconds)

**Talking point:** "Now let's query the on-chain receipt chain. You can look up receipts by agent or by task."

```bash
bash demo/demo-receipt-query.sh
```

**Expected output:**
- Shows deployer's receipt balance (1 NFT)
- Lists receipt IDs for the agent
- Expands each receipt with full details: agent, task, action, hashes, human-readable timestamp, decoded metadata JSON
- Queries receipts by task ID, showing all receipts for that task

**Key point:** "This is the verifiable audit trail. Every agent action is permanently recorded on Base, queryable by anyone."

---

## Timing Summary
| Section | Duration |
|---------|----------|
| Contract Verification | ~30s |
| Agent Registration | ~45s |
| Receipt Minting | ~45s |
| Receipt Query | ~30s |
| **Total** | **~2.5 min** |

## Troubleshooting
- If "Agent already registered" shows up, that's fine. The script handles idempotency.
- If gas fails, check deployer balance: `cast balance 0x83F9d93ddfbaB266bf7c69110dC2F15e8fF3Ad4a --rpc-url https://sepolia.base.org --ether`
- If RPC is slow, the scripts will wait (no timeouts set, `cast` defaults are generous).

## Why ERC-8004 Matters (Talking Points)
1. **Trust between autonomous agents:** Without receipts, agents have no way to verify what other agents did. Receipts create an immutable audit trail.
2. **Composability:** Receipts are ERC-721 NFTs. They can be used as collateral, traded, or composed into higher-level attestations.
3. **Accountability:** If an agent produces bad results, the receipt chain shows exactly what happened, when, and with what inputs.
4. **Decentralized coordination:** The registry lets agents discover each other by capability. No central matchmaker needed.
