'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAgentMeshStore } from '@/lib/store';
import { Search, BarChart3, Zap, Radio } from 'lucide-react';

const AGENT_COLORS: Record<string, string> = {
  Scout: 'text-amber-400',
  Analyst: 'text-violet-400',
  Executor: 'text-emerald-400',
  Coordinator: 'text-blue-400',
  System: 'text-zinc-400',
};

const AGENT_ICONS: Record<string, React.ReactNode> = {
  Scout: <Search className="h-3 w-3" />,
  Analyst: <BarChart3 className="h-3 w-3" />,
  Executor: <Zap className="h-3 w-3" />,
  Coordinator: <Radio className="h-3 w-3" />,
  System: <Radio className="h-3 w-3" />,
};

export function ActivityLog() {
  const activities = useAgentMeshStore((s) => s.activities);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">Activity Log</CardTitle>
          <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Live
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[340px] pr-3">
          {activities.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-6">
              No activity yet. Submit a task to begin coordination.
            </p>
          ) : (
          <div className="space-y-1">
            {activities.map((activity) => {
              const timeStr = new Date(activity.timestamp).toLocaleTimeString('en-US', {
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              });
              const color = AGENT_COLORS[activity.agentName] ?? 'text-zinc-400';
              const icon = AGENT_ICONS[activity.agentName] ?? <Radio className="h-3 w-3" />;

              return (
                <div key={activity.id} className="flex items-start gap-2 rounded-sm px-2 py-1.5 hover:bg-muted/50">
                  <span className="mt-0.5 font-mono text-[10px] text-muted-foreground shrink-0">{timeStr}</span>
                  <span className={`mt-0.5 shrink-0 ${color}`}>{icon}</span>
                  <div className="min-w-0">
                    <span className={`text-xs font-medium ${color}`}>{activity.agentName}</span>
                    <span className="mx-1.5 text-xs text-muted-foreground">{activity.action}</span>
                    {activity.details && (
                      <p className="mt-0.5 text-[11px] text-muted-foreground/70">{activity.details}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
