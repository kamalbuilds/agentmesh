import { defineChain } from 'viem';
import deployedAddresses from './addresses.json';

export const baseSepolia = defineChain({
  id: 84532,
  name: 'Base Sepolia',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: {
      http: [process.env.NEXT_PUBLIC_BASE_SEPOLIA_RPC || 'https://sepolia.base.org'],
    },
  },
  blockExplorers: {
    default: {
      name: 'BaseScan',
      url: 'https://sepolia.basescan.org',
    },
  },
  testnet: true,
});

// Contract addresses (deployed on Base Sepolia)
// Updated after deployment via contracts/scripts/deploy.mjs
export const CONTRACT_ADDRESSES = {
  agentReceipt: (process.env.NEXT_PUBLIC_RECEIPT_CONTRACT_ADDRESS ||
    deployedAddresses.AgentReceipt) as `0x${string}`,
  agentRegistry: (process.env.NEXT_PUBLIC_REGISTRY_CONTRACT_ADDRESS ||
    deployedAddresses.AgentRegistry) as `0x${string}`,
} as const;
