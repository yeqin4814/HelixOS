"use client";

/**
 * VoltAgent Client
 * 
 * React hooks and utilities for frontend integration with VoltAgent APIs.
 */

import { useState, useCallback } from 'react';
import type { AgentStatusLevel, SubAgent, TaskQueueItem } from './types';

// =============================================================================
// API Response Types
// =============================================================================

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
    tools: { name: string; description: string }[];
}

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
}

// =============================================================================
// API Client
// =============================================================================

const API_BASE = '/api';

export const agentApi = {
    /**
     * List all platform agents
     */
    async listAgents(): Promise<AgentListItem[]> {
        const res = await fetch(`${API_BASE}/agents`);
        if (!res.ok) throw new Error('Failed to fetch agents');
        const data = await res.json();
        return data.agents;
    },

    /**
     * Get agent details including sub-agents
     */
    async getAgent(agentId: string): Promise<AgentDetail> {
        const res = await fetch(`${API_BASE}/agents/${agentId}`);
        if (!res.ok) throw new Error(`Failed to fetch agent: ${agentId}`);
        return res.json();
    },

    /**
     * Trigger an agent with a message
     */
    async triggerAgent(agentId: string, message: string): Promise<{ response: string; executionId: string }> {
        const res = await fetch(`${API_BASE}/agents`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ agentId, message }),
        });
        if (!res.ok) throw new Error('Failed to trigger agent');
        return res.json();
    },

    /**
     * Chat with an agent
     */
    async chat(agentId: string, message: string, conversationId?: string): Promise<{ response: string; conversationId: string }> {
        const res = await fetch(`${API_BASE}/agents/${agentId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, conversationId }),
        });
        if (!res.ok) throw new Error('Chat failed');
        return res.json();
    },
};

// =============================================================================
// React Hooks
// =============================================================================

/**
 * Hook to fetch and manage list of agents
 */
export function useAgentList() {
    const [agents, setAgents] = useState<AgentListItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const fetchAgents = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await agentApi.listAgents();
            setAgents(data);
        } catch (e) {
            setError(e instanceof Error ? e : new Error('Unknown error'));
        } finally {
            setLoading(false);
        }
    }, []);

    return { agents, loading, error, fetchAgents };
}

/**
 * Hook to fetch agent details
 */
export function useAgentDetail(agentId: string | null) {
    const [agent, setAgent] = useState<AgentDetail | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const fetchAgent = useCallback(async () => {
        if (!agentId) return;
        setLoading(true);
        setError(null);
        try {
            const data = await agentApi.getAgent(agentId);
            setAgent(data);
        } catch (e) {
            setError(e instanceof Error ? e : new Error('Unknown error'));
        } finally {
            setLoading(false);
        }
    }, [agentId]);

    return { agent, loading, error, fetchAgent };
}

/**
 * Hook for chatting with an agent
 */
export function useAgentChat(agentId: string) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [conversationId, setConversationId] = useState<string | null>(null);

    const sendMessage = useCallback(async (content: string) => {
        setLoading(true);
        setError(null);

        // Add user message immediately
        const userMessage: ChatMessage = {
            role: 'user',
            content,
            timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, userMessage]);

        try {
            const result = await agentApi.chat(agentId, content, conversationId || undefined);
            setConversationId(result.conversationId);

            const assistantMessage: ChatMessage = {
                role: 'assistant',
                content: result.response,
                timestamp: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, assistantMessage]);
        } catch (e) {
            setError(e instanceof Error ? e : new Error('Unknown error'));
        } finally {
            setLoading(false);
        }
    }, [agentId, conversationId]);

    const clearChat = useCallback(() => {
        setMessages([]);
        setConversationId(null);
    }, []);

    return { messages, loading, error, sendMessage, clearChat };
}

/**
 * Hook for triggering an agent (one-shot execution)
 */
export function useAgentTrigger() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [lastResult, setLastResult] = useState<{ response: string; executionId: string } | null>(null);

    const trigger = useCallback(async (agentId: string, message: string) => {
        setLoading(true);
        setError(null);
        try {
            const result = await agentApi.triggerAgent(agentId, message);
            setLastResult(result);
            return result;
        } catch (e) {
            const error = e instanceof Error ? e : new Error('Unknown error');
            setError(error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    return { trigger, loading, error, lastResult };
}

// =============================================================================
// Task Queue Utilities (Mock until backend implements)
// =============================================================================

export function getMockTaskQueue(agentId: string): TaskQueueItem[] {
    const now = new Date();
    return [
        {
            id: `${agentId}-task-1`,
            agentId,
            name: 'Daily Freshness Check',
            status: 'complete',
            priority: 'high',
            createdAt: new Date(now.getTime() - 3600000),
            startedAt: new Date(now.getTime() - 3500000),
            completedAt: new Date(now.getTime() - 3400000),
        },
        {
            id: `${agentId}-task-2`,
            agentId,
            name: 'Schema Drift Analysis',
            status: 'running',
            priority: 'normal',
            createdAt: new Date(now.getTime() - 1800000),
            startedAt: new Date(now.getTime() - 1700000),
        },
        {
            id: `${agentId}-task-3`,
            agentId,
            name: 'Validation Rules Update',
            status: 'pending',
            priority: 'low',
            createdAt: now,
        },
    ];
}
