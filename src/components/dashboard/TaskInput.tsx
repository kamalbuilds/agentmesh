'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAgentMeshStore } from '@/lib/store';
import { Send, Loader2 } from 'lucide-react';

const EXAMPLE_TASKS = [
  'Research the latest DeFi yield strategies and verify on-chain returns',
  'Analyze NFT market trends and generate a verified report',
  'Scout emerging L2 protocols and validate their TVL claims',
];

export function TaskInput() {
  const [input, setInput] = useState('');
  const submitTask = useAgentMeshStore((s) => s.submitTask);
  const isSubmitting = useAgentMeshStore((s) => s.isSubmitting);
  const currentTask = useAgentMeshStore((s) => s.currentTask);
  const error = useAgentMeshStore((s) => s.error);
  const isRunning = isSubmitting || (currentTask !== null && currentTask.status !== 'complete');

  async function handleSubmit() {
    const text = input.trim();
    if (!text || isRunning) return;
    setInput('');
    await submitTask(text);
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe a task for the agent mesh..."
          className="min-h-[60px] resize-none text-sm"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        <Button
          size="icon"
          onClick={handleSubmit}
          disabled={!input.trim() || isRunning}
          className="h-auto shrink-0"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </div>
      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}
      <div className="flex flex-wrap gap-1.5">
        {EXAMPLE_TASKS.map((task) => (
          <button
            key={task}
            onClick={() => setInput(task)}
            disabled={isRunning}
            className="rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            {task.length > 50 ? task.slice(0, 50) + '...' : task}
          </button>
        ))}
      </div>
    </div>
  );
}
