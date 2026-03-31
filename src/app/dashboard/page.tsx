'use client';

import { useEffect } from 'react';
import { useAgentMeshStore } from '@/lib/store';
import { AgentCard } from '@/components/dashboard/AgentCard';
import { TaskFlow } from '@/components/dashboard/TaskFlow';
import { ReceiptChain } from '@/components/dashboard/ReceiptChain';
import { ActivityLog } from '@/components/dashboard/ActivityLog';
import { CoordinationPanel } from '@/components/dashboard/CoordinationPanel';
import { TaskInput } from '@/components/dashboard/TaskInput';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export default function DashboardPage() {
  const agents = useAgentMeshStore((s) => s.agents);
  const currentTask = useAgentMeshStore((s) => s.currentTask);
  const isLoading = useAgentMeshStore((s) => s.isLoading);
  const error = useAgentMeshStore((s) => s.error);
  const refreshAll = useAgentMeshStore((s) => s.refreshAll);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Real-time multi-agent coordination with verifiable receipts
        </p>
      </div>

      {/* Error Banner */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Task Input */}
      <TaskInput />

      <Separator />

      {/* Agent Cards */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[160px] rounded-lg" />
          ))}
        </div>
      ) : agents.length === 0 ? (
        <div className="rounded-lg border border-border p-6 text-center text-sm text-muted-foreground">
          No agents registered. Connecting to agent registry...
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {agents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-4">
          <CoordinationPanel />
          <TaskFlow task={currentTask} />
        </div>
        <div className="space-y-4">
          <ActivityLog />
          <ReceiptChain />
        </div>
      </div>
    </div>
  );
}
