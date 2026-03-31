'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { Agent } from '@/types';
import { Search, BarChart3, Zap } from 'lucide-react';

const AGENT_ICONS: Record<Agent['type'], React.ReactNode> = {
  scout: <Search className="h-4 w-4" />,
  analyst: <BarChart3 className="h-4 w-4" />,
  executor: <Zap className="h-4 w-4" />,
};

const STATUS_COLORS: Record<Agent['status'], string> = {
  idle: 'bg-zinc-500',
  working: 'bg-blue-500 animate-pulse',
  complete: 'bg-emerald-500',
  error: 'bg-red-500',
};

const STATUS_BADGE_VARIANT: Record<Agent['status'], 'default' | 'secondary' | 'destructive' | 'outline'> = {
  idle: 'secondary',
  working: 'default',
  complete: 'outline',
  error: 'destructive',
};

export function AgentCard({ agent }: { agent: Agent }) {
  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute top-0 left-0 h-1 w-full ${agent.status === 'working' ? 'bg-blue-500/60' : 'bg-transparent'}`} />
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
            {AGENT_ICONS[agent.type]}
          </div>
          <div>
            <CardTitle className="text-sm font-medium">{agent.name}</CardTitle>
            <p className="text-xs text-muted-foreground capitalize">{agent.type}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${STATUS_COLORS[agent.status]}`} />
          <Badge variant={STATUS_BADGE_VARIANT[agent.status]} className="text-[10px] uppercase tracking-wider">
            {agent.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-1">
          {agent.capabilities.map((cap) => (
            <span key={cap} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {cap}
            </span>
          ))}
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Reputation</span>
            <span className="font-mono font-medium">{agent.reputation}/100</span>
          </div>
          <Progress value={agent.reputation} className="h-1.5" />
        </div>
        <p className="truncate font-mono text-[10px] text-muted-foreground">{agent.address}</p>
      </CardContent>
    </Card>
  );
}
