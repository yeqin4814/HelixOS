import type { AgentStatusLevel, SubAgent, TaskQueueItem } from './types';
export interface AgentListItem {
    id: string;
    name: string;
    description: string;
    status: AgentStatusLevel;
    subAgentCount: number;
}
export interface AgentDetail {
    id: string;
    name: string;
    description: string;
    status: AgentStatusLevel;
    subAgents: SubAgent[];
    tools: {
        name: string;
        description: string;
    }[];
}
export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
}
export declare const agentApi: {
    /**
     * List all platform agents
     */
    listAgents(): Promise<AgentListItem[]>;
    /**
     * Get agent details including sub-agents
     */
    getAgent(agentId: string): Promise<AgentDetail>;
    /**
     * Trigger an agent with a message
     */
    triggerAgent(agentId: string, message: string): Promise<{
        response: string;
        executionId: string;
    }>;
    /**
     * Chat with an agent
     */
    chat(agentId: string, message: string, conversationId?: string): Promise<{
        response: string;
        conversationId: string;
    }>;
};
/**
 * Hook to fetch and manage list of agents
 */
export declare function useAgentList(): {
    agents: AgentListItem[];
    loading: boolean;
    error: Error | null;
    fetchAgents: () => Promise<void>;
};
/**
 * Hook to fetch agent details
 */
export declare function useAgentDetail(agentId: string | null): {
    agent: AgentDetail | null;
    loading: boolean;
    error: Error | null;
    fetchAgent: () => Promise<void>;
};
/**
 * Hook for chatting with an agent
 */
export declare function useAgentChat(agentId: string): {
    messages: ChatMessage[];
    loading: boolean;
    error: Error | null;
    sendMessage: (content: string) => Promise<void>;
    clearChat: () => void;
};
/**
 * Hook for triggering an agent (one-shot execution)
 */
export declare function useAgentTrigger(): {
    trigger: (agentId: string, message: string) => Promise<{
        response: string;
        executionId: string;
    }>;
    loading: boolean;
    error: Error | null;
    lastResult: {
        response: string;
        executionId: string;
    } | null;
};
export declare function getMockTaskQueue(agentId: string): TaskQueueItem[];
//# sourceMappingURL=voltagent-client.d.ts.map