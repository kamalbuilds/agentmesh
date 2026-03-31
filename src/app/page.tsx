import Link from 'next/link';
import { Hexagon, ArrowRight, Shield, Network, FileCheck2, Database } from 'lucide-react';

const FEATURES = [
  {
    icon: Network,
    title: 'Agent Coordination',
    description: 'Tasks are decomposed, bid on, and assigned to specialized agents through a trustless protocol.',
  },
  {
    icon: FileCheck2,
    title: 'Verifiable Receipts',
    description: 'Every agent action produces an ERC-8004 receipt anchored on-chain for full auditability.',
  },
  {
    icon: Shield,
    title: 'Reputation System',
    description: 'Agents build reputation through verified task completion, ensuring quality coordination.',
  },
  {
    icon: Database,
    title: 'Decentralized Storage',
    description: 'Intermediate results are stored on Filecoin via Storacha for persistent, verifiable data.',
  },
];

const TECH_BADGES = [
  'Base Sepolia',
  'ERC-8004',
  'Filecoin',
  'Lit Protocol',
  'Storacha',
  'Next.js 16',
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="w-full max-w-3xl space-y-12 py-20">
        {/* Hero */}
        <div className="space-y-6 text-center">
          <div className="flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-card">
              <Hexagon className="h-8 w-8 text-blue-400" />
            </div>
          </div>
          <div className="space-y-3">
            <h1 className="text-4xl font-bold tracking-tight">AgentMesh</h1>
            <p className="mx-auto max-w-lg text-lg text-muted-foreground">
              Multi-Agent Coordination Protocol with Verifiable Receipts
            </p>
          </div>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted-foreground/80">
            AgentMesh enables autonomous AI agents to coordinate on complex tasks
            through trustless decomposition, competitive bidding, and cryptographically
            verifiable execution receipts anchored on-chain.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-blue-600 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-500"
            >
              Launch Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-2 gap-4">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-lg border border-border bg-card p-5 space-y-2"
            >
              <feature.icon className="h-5 w-5 text-blue-400" />
              <h3 className="text-sm font-medium">{feature.title}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Tech badges */}
        <div className="flex flex-wrap justify-center gap-2">
          {TECH_BADGES.map((badge) => (
            <span
              key={badge}
              className="rounded-full border border-border px-3 py-1 font-mono text-xs text-muted-foreground"
            >
              {badge}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
