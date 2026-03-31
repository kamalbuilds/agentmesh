'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Task } from '@/types';
import { ArrowDown, Circle, CheckCircle2, Loader2 } from 'lucide-react';

const SUBTASK_ICONS: Record<string, React.ReactNode> = {
  pending: <Circle className="h-3.5 w-3.5 text-zinc-500" />,
  assigned: <Circle className="h-3.5 w-3.5 text-blue-400" />,
  executing: <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />,
  complete: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />,
};

const TASK_STATUS_LABEL: Record<Task['status'], string> = {
  pending: 'Pending',
  decomposing: 'Decomposing',
  bidding: 'Bidding',
  executing: 'Executing',
  complete: 'Complete',
};

export function TaskFlow({ task }: { task: Task | null }) {
  if (!task) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Task Flow</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-sm text-muted-foreground py-8">
            Submit a task to see the coordination flow
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">Task Flow</CardTitle>
        <Badge variant={task.status === 'complete' ? 'outline' : 'default'} className="text-[10px] uppercase tracking-wider">
          {TASK_STATUS_LABEL[task.status]}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Root task */}
        <div className="rounded-md border border-border bg-muted/50 p-3">
          <p className="text-sm font-medium">{task.description}</p>
          <p className="mt-1 font-mono text-[10px] text-muted-foreground">{task.id}</p>
        </div>

        <div className="flex justify-center">
          <ArrowDown className="h-4 w-4 text-muted-foreground" />
        </div>

        {/* Subtasks */}
        <div className="space-y-2">
          {task.subtasks.map((sub) => (
            <div
              key={sub.id}
              className="flex items-start gap-3 rounded-md border border-border p-2.5"
            >
              <div className="mt-0.5">{SUBTASK_ICONS[sub.status]}</div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium">{sub.description}</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {sub.requiredCapability}
                  </span>
                  {sub.assignedAgentId && (
                    <span className="font-mono text-[10px] text-blue-400">
                      {sub.assignedAgentId.split('-')[1]}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
