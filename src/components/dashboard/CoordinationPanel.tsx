'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAgentMeshStore } from '@/lib/store';
import { Network } from 'lucide-react';

const PHASE_ORDER: Record<string, number> = {
  pending: 0,
  decomposing: 1,
  bidding: 2,
  executing: 3,
  complete: 4,
};

const PHASES = [
  { key: 'pending', label: 'Submitted' },
  { key: 'decomposing', label: 'Decomposing' },
  { key: 'bidding', label: 'Bidding' },
  { key: 'executing', label: 'Executing' },
  { key: 'complete', label: 'Complete' },
] as const;

export function CoordinationPanel() {
  const currentTask = useAgentMeshStore((s) => s.currentTask);
  const agents = useAgentMeshStore((s) => s.agents);
  const receipts = useAgentMeshStore((s) => s.receipts);

  const workingAgents = agents.filter((a) => a.status === 'working').length;
  const totalReceipts = receipts.length;
  const currentPhase = currentTask ? PHASE_ORDER[currentTask.status] : -1;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <Network className="h-4 w-4 text-blue-400" />
          <CardTitle className="text-sm font-medium">Coordination Status</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center">
            <p className="font-mono text-2xl font-bold">{agents.length}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Agents</p>
          </div>
          <div className="text-center">
            <p className="font-mono text-2xl font-bold text-blue-400">{workingAgents}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Active</p>
          </div>
          <div className="text-center">
            <p className="font-mono text-2xl font-bold text-emerald-400">{totalReceipts}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Receipts</p>
          </div>
        </div>

        <Separator />

        {/* Phase progress */}
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Coordination phases</p>
          <div className="flex items-center gap-1">
            {PHASES.map((phase, i) => {
              const isActive = i === currentPhase;
              const isDone = i < currentPhase;
              return (
                <div key={phase.key} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className={`h-1.5 w-full rounded-full transition-colors ${
                      isDone
                        ? 'bg-emerald-500'
                        : isActive
                          ? 'bg-blue-500 animate-pulse'
                          : 'bg-muted'
                    }`}
                  />
                  <span className={`text-[9px] tracking-wider ${isActive ? 'text-blue-400 font-medium' : 'text-muted-foreground'}`}>
                    {phase.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {currentTask && (
          <>
            <Separator />
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Current task</p>
              <p className="text-sm">{currentTask.description}</p>
              <div className="flex items-center gap-2 pt-1">
                <Badge variant="outline" className="font-mono text-[10px]">{currentTask.id}</Badge>
                <Badge variant="secondary" className="text-[10px]">
                  {currentTask.subtasks.length} subtasks
                </Badge>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
