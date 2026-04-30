export type AgentStatus = 'active' | 'idle' | 'paused' | 'error';

export interface Agent {
  id: string;
  name: string;
  role: string;
  description: string;
  status: AgentStatus;
  task?: string;
  priority?: number;
  tags?: string[];
  logs?: string[];
}

export interface Group {
  id: string;
  name: string;
  agentIds: string[];
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error';
  message: string;
  agentId?: string;
}
