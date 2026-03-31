import { createWalletClient, createPublicClient, http, defineChain } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const abisDir = path.join(__dirname, "..", "..", "src", "lib", "contracts", "abis");

const baseSepolia = defineChain({
  id: 84532,
  name: "Base Sepolia",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: ["https://sepolia.base.org"] } },
  blockExplorers: { default: { name: "BaseScan", url: "https://sepolia.basescan.org" } },
  testnet: true,
});

const PRIVATE_KEY = process.env.DEPLOYER_PRIVATE_KEY;
if (!PRIVATE_KEY) {
  console.error("Set DEPLOYER_PRIVATE_KEY env var");
  process.exit(1);
}

const account = privateKeyToAccount(PRIVATE_KEY);

const walletClient = createWalletClient({
  account,
  chain: baseSepolia,
  transport: http(),
});

const publicClient = createPublicClient({
  chain: baseSepolia,
  transport: http(),
});

async function deployContract(name) {
  const artifact = JSON.parse(fs.readFileSync(path.join(abisDir, `${name}.json`), "utf8"));
  console.log(`Deploying ${name}...`);

  const hash = await walletClient.deployContract({
    abi: artifact.abi,
    bytecode: artifact.bytecode,
  });

  console.log(`  tx: ${hash}`);
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  console.log(`  deployed at: ${receipt.contractAddress}`);
  return receipt.contractAddress;
}

async function main() {
  console.log(`Deployer: ${account.address}`);
  const balance = await publicClient.getBalance({ address: account.address });
  console.log(`Balance: ${balance} wei`);

  if (balance === 0n) {
    console.error("No ETH! Get testnet ETH from https://www.alchemy.com/faucets/base-sepolia");
    process.exit(1);
  }

  const receiptAddr = await deployContract("AgentReceipt");
  const registryAddr = await deployContract("AgentRegistry");

  // Write addresses to a file the frontend can import
  const addresses = {
    AgentReceipt: receiptAddr,
    AgentRegistry: registryAddr,
    chainId: 84532,
    deployer: account.address,
    deployedAt: new Date().toISOString(),
  };

  const addressesPath = path.join(__dirname, "..", "..", "src", "lib", "contracts", "addresses.json");
  fs.writeFileSync(addressesPath, JSON.stringify(addresses, null, 2));
  console.log(`\nAddresses written to ${addressesPath}`);
  console.log(JSON.stringify(addresses, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
