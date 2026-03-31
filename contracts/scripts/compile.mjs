import solc from "solc";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const contractsDir = path.join(__dirname, "..", "src");
const outputDir = path.join(__dirname, "..", "..", "src", "lib", "contracts", "abis");

// Read contract sources
const sources = {};
for (const file of fs.readdirSync(contractsDir)) {
  if (file.endsWith(".sol")) {
    sources[file] = { content: fs.readFileSync(path.join(contractsDir, file), "utf8") };
  }
}

const input = {
  language: "Solidity",
  sources,
  settings: {
    optimizer: { enabled: true, runs: 200 },
    outputSelection: {
      "*": {
        "*": ["abi", "evm.bytecode.object"],
      },
    },
  },
};

// Import callback to resolve OpenZeppelin imports
function findImports(importPath) {
  const nodeModules = path.join(__dirname, "..", "..", "node_modules");
  const fullPath = path.join(nodeModules, importPath);
  try {
    return { contents: fs.readFileSync(fullPath, "utf8") };
  } catch (e) {
    return { error: `File not found: ${importPath}` };
  }
}

console.log("Compiling contracts...");
const output = JSON.parse(solc.compile(JSON.stringify(input), { import: findImports }));

if (output.errors) {
  const errors = output.errors.filter((e) => e.severity === "error");
  if (errors.length > 0) {
    console.error("Compilation errors:");
    errors.forEach((e) => console.error(e.formattedMessage));
    process.exit(1);
  }
  // Print warnings
  output.errors
    .filter((e) => e.severity === "warning")
    .forEach((e) => console.warn(e.formattedMessage));
}

// Write ABIs and bytecode
fs.mkdirSync(outputDir, { recursive: true });

for (const [fileName, contracts] of Object.entries(output.contracts)) {
  for (const [contractName, contract] of Object.entries(contracts)) {
    const abiPath = path.join(outputDir, `${contractName}.json`);
    fs.writeFileSync(
      abiPath,
      JSON.stringify(
        {
          abi: contract.abi,
          bytecode: `0x${contract.evm.bytecode.object}`,
        },
        null,
        2
      )
    );
    console.log(`  ${contractName} -> ${abiPath}`);
  }
}

console.log("Done!");
