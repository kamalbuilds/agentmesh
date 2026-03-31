import { create } from 'zustand';
import type { Agent, Task, Receipt, Activity } from '@/types';

interface AgentMeshState {
  agents: Agent[];
  tasks: Task[];
  receipts: Receipt[];
  activities: Activity[];
  currentTask: Task | null;
  isSubmitting: boolean;
  error: string | null;
  isLoading: boolean;

  // Real API actions
  fetchAgents: () => Promise<void>;
  fetchTasks: () => Promise<void>;
  fetchReceipts: () => Promise<void>;
  fetchActivities: () => Promise<void>;
  submitTask: (description: string) => Promise<void>;
  pollTaskStatus: (taskId: string) => Promise<void>;
  refreshAll: () => Promise<void>;
  clearError: () => void;
}

export const useAgentMeshStore = create<AgentMeshState>((set, get) => ({
  agents: [],
  tasks: [],
  receipts: [],
  activities: [],
  currentTask: null,
  isSubmitting: false,
  error: null,
  isLoading: true,

  fetchAgents: async () => {
    try {
      const res = await fetch('/api/agents');
      if (!res.ok) throw new Error(`Failed to fetch agents: ${res.status}`);
      const agents: Agent[] = await res.json();
      set({ agents });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to fetch agents' });
    }
  },

  fetchTasks: async () => {
    try {
      const res = await fetch('/api/tasks');
      if (!res.ok) throw new Error(`Failed to fetch tasks: ${res.status}`);
      const tasks: Task[] = await res.json();
      const currentTask = get().currentTask;
      // Update currentTask if it exists in the new data
      const updatedCurrent = currentTask
        ? tasks.find((t) => t.id === currentTask.id) || null
        : tasks.find((t) => t.status !== 'complete') || null;
      set({ tasks, currentTask: updatedCurrent });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to fetch tasks' });
    }
  },

  fetchReceipts: async () => {
    try {
      const res = await fetch('/api/receipts');
      if (!res.ok) throw new Error(`Failed to fetch receipts: ${res.status}`);
      const receipts: Receipt[] = await res.json();
      set({ receipts });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to fetch receipts' });
    }
  },

  fetchActivities: async () => {
    try {
      const res = await fetch('/api/activities');
      if (!res.ok) throw new Error(`Failed to fetch activities: ${res.status}`);
      const activities: Activity[] = await res.json();
      set({ activities });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to fetch activities' });
    }
  },

  submitTask: async (description: string) => {
    set({ isSubmitting: true, error: null });
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Failed to submit task: ${res.status}`);
      }
      const task: Task = await res.json();
      set((state) => ({
        currentTask: task,
        tasks: [task, ...state.tasks],
        isSubmitting: false,
      }));

      // Start polling for updates since coordination runs async on server
      get().pollTaskStatus(task.id);
    } catch (err) {
      set({
        isSubmitting: false,
        error: err instanceof Error ? err.message : 'Failed to submit task',
      });
    }
  },

  pollTaskStatus: async (taskId: string) => {
    const poll = async () => {
      try {
        const res = await fetch(`/api/tasks/${taskId}`);
        if (!res.ok) return;
        const taskData = await res.json();
        set((state) => ({
          currentTask: taskData,
          tasks: state.tasks.map((t) => (t.id === taskId ? taskData : t)),
        }));

        // Also refresh agents, receipts, activities since they change during coordination
        await Promise.all([
          get().fetchAgents(),
          get().fetchReceipts(),
          get().fetchActivities(),
        ]);

        // Keep polling if task isn't complete
        if (taskData.status !== 'complete') {
          setTimeout(poll, 1000);
        }
      } catch {
        // Silent fail on poll, will retry
        setTimeout(poll, 2000);
      }
    };

    // Start polling after a brief delay to let server begin coordination
    setTimeout(poll, 500);
  },

  refreshAll: async () => {
    set({ isLoading: true });
    await Promise.all([
      get().fetchAgents(),
      get().fetchTasks(),
      get().fetchReceipts(),
      get().fetchActivities(),
    ]);
    set({ isLoading: false });
  },

  clearError: () => set({ error: null }),
}));
