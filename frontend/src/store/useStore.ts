import { create } from 'zustand';
import type { Agent, AgentStatus, Group, LogEntry } from '../types';

interface StoreState {
  agents: Agent[];
  selectedAgents: string[];
  groups: Group[];
  logs: LogEntry[];
  
  // Actions
  fetchAgents: () => Promise<void>;
  fetchLogs: () => Promise<void>;
  selectAgent: (id: string, selected: boolean) => void;
  selectAllAgents: (selected: boolean) => void;
  setAgentStatus: (id: string, status: AgentStatus) => void;
  bulkSetAgentStatus: (status: AgentStatus) => void;
  giveOrder: (agentId: string, order: string) => Promise<void>;
  verifyConnection: () => Promise<{status: string, message: string}>;
  addLog: (log: Omit<LogEntry, 'id' | 'timestamp'>) => void;
}

export const useStore = create<StoreState>((set, get) => ({
  agents: [],
  selectedAgents: [],
  groups: [
    { id: 'g1', name: 'Alpha Squad', agentIds: ['researcher', 'coder'] },
    { id: 'g2', name: 'Command', agentIds: ['army_commander'] },
  ],
  logs: [],

  fetchAgents: async () => {
    try {
      const res = await fetch('/api/agents');
      if (res.ok) {
        const data = await res.json();
        set({ agents: data });
      }
    } catch (e) {
      console.error('Failed to fetch agents:', e);
    }
  },

  fetchLogs: async () => {
    try {
      const res = await fetch('/api/logs');
      if (res.ok) {
        const data = await res.json();
        set({ logs: data });
      }
    } catch (e) {
      console.error('Failed to fetch logs:', e);
    }
  },

  selectAgent: (id, selected) => {
    set((state) => {
      if (selected) {
        return { selectedAgents: [...new Set([...state.selectedAgents, id])] };
      } else {
        return { selectedAgents: state.selectedAgents.filter((a) => a !== id) };
      }
    });
  },

  selectAllAgents: (selected) => {
    set((state) => {
      if (selected) {
        return { selectedAgents: state.agents.map((a) => a.id) };
      } else {
        return { selectedAgents: [] };
      }
    });
  },

  setAgentStatus: (id, status) => {
    set((state) => ({
      agents: state.agents.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
  },

  bulkSetAgentStatus: (status) => {
    const { selectedAgents, setAgentStatus } = get();
    selectedAgents.forEach((id) => {
      setAgentStatus(id, status);
    });
  },

  giveOrder: async (agentId: string, order: string) => {
    try {
      const res = await fetch(`/api/agents/${agentId}/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order })
      });
      if (res.ok) {
        get().fetchAgents();
        get().fetchLogs();
      }
    } catch (e) {
      console.error('Failed to give order:', e);
    }
  },

  verifyConnection: async () => {
    try {
      const res = await fetch('/api/verify');
      const data = await res.json();
      return data;
    } catch (e) {
      return { status: 'error', message: 'Failed to reach backend API' };
    }
  },

  addLog: (log) => {
    const newLog: LogEntry = {
      ...log,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
    };
    set((state) => ({ logs: [newLog, ...state.logs].slice(0, 100) }));
  },
}));
