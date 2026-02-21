/**
 * Agents API Route
 * 
 * GET /api/agents - List all platform agents with status
 * POST /api/agents - Trigger an agent with a message
 */

import { NextRequest, NextResponse } from 'next/server';
import { platformAgents, PlatformAgentId, getAgentMetadata as getPlatformMetadata } from '@/lib/agents/platform-agents';
import { evidencePlatformOrchestrator } from '@/lib/agents/evidence-orchestrator';
import { AgentStatusLevel } from '@/lib/agents/types';
import { Agent } from '@voltagent/core';

// Merge all available agents for the unified registry
const allAgents: Record<string, any> = {
    ...platformAgents,
    'evidence-agent': evidencePlatformOrchestrator,
};

function getMetadata(agentId: string) {
    if (agentId in platformAgents) {
        return getPlatformMetadata(agentId as PlatformAgentId);
    }
    const agent = allAgents[agentId];
    return {
        id: agentId,
        name: agent.name,
        purpose: agent.purpose || '',
        toolCount: 0,
        status: 'active' as AgentStatusLevel,
        subAgentCount: agent.getSubAgents().length,
    };
}

export interface AgentListResponse {
    agents: {
        id: string;
        name: string;
        purpose: string;
        status: AgentStatusLevel;
        subAgentCount: number;
    }[];
}

export interface AgentTriggerRequest {
    agentId: string;
    message: string;
    context?: Record<string, unknown>;
}

export interface AgentTriggerResponse {
    agentId: string;
    response: string;
    executionId: string;
    timestamp: string;
}

/**
 * GET /api/agents
 * Returns list of all platform agents with their current status
 */
export async function GET(): Promise<NextResponse<AgentListResponse>> {
    const agents = Object.keys(allAgents).map((id) => {
        const metadata = getMetadata(id);
        return {
            id,
            name: metadata.name,
            purpose: metadata.purpose,
            status: 'active' as AgentStatusLevel,
            subAgentCount: metadata.subAgentCount,
        };
    });

    return NextResponse.json({ agents });
}

/**
 * POST /api/agents
 * Trigger an agent with a message
 */
export async function POST(request: NextRequest): Promise<NextResponse<AgentTriggerResponse | { error: string }>> {
    try {
        const body = await request.json() as AgentTriggerRequest;
        const { agentId, message } = body;

        if (!agentId || !message) {
            return NextResponse.json(
                { error: 'agentId and message are required' },
                { status: 400 }
            );
        }

        const agent = allAgents[agentId];
        if (!agent) {
            return NextResponse.json(
                { error: `Agent not found: ${agentId}` },
                { status: 404 }
            );
        }

        // Execute the agent
        const executionId = `exec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

        // Use VoltAgent's generateText method
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = await (agent as any).generateText(message);

        return NextResponse.json({
            agentId,
            response: result.text,
            executionId,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Agent execution error:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Agent execution failed' },
            { status: 500 }
        );
    }
}
