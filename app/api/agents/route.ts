/**
 * Agents API Route
 * 
 * GET /api/agents - List all platform agents with status
 * POST /api/agents - Trigger an agent with a message
 */

import { NextRequest, NextResponse } from 'next/server';
import { platformAgents, PlatformAgentId, getAgentMetadata as getPlatformMetadata } from '@/packages/core/agents/src/platform-agents';
import { evidencePlatformOrchestrator } from '@/packages/core/agents/src/evidence-orchestrator';
import { AgentStatusLevel } from '@/packages/core/agents/src/types';
import { Agent } from '@voltagent/core';
import { z } from "zod";
import { requireAuthenticated, validateJson } from "@/lib/api/route-security";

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
    const subAgents = agent.getSubAgents ? agent.getSubAgents() : [];
    return {
        id: agentId,
        name: agent.name,
        purpose: agent.purpose || '',
        toolCount: 0,
        status: 'active' as AgentStatusLevel,
        subAgentCount: subAgents.length,
        subAgents: subAgents.map((sa: any) => ({
            name: sa.name || 'Unknown Agent',
            purpose: sa.purpose || 'Specialized task processing'
        })),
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

const triggerSchema = z.object({
    agentId: z.string().min(1),
    message: z.string().min(1),
    context: z.record(z.string(), z.unknown()).optional(),
});

/**
 * GET /api/agents
 * Returns list of all platform agents with their current status and sub-agents
 */
export async function GET(request: NextRequest): Promise<NextResponse<any>> {
    // Agent registry is operational metadata; require auth outside dev bypass.
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    const agents = Object.keys(allAgents).map((id) => {
        const metadata = getMetadata(id);
        return {
            ...metadata,
            status: 'active' as AgentStatusLevel,
        };
    });

    return NextResponse.json({ agents });
}

/**
 * POST /api/agents
 * Trigger an agent with a message
 */
export async function POST(request: NextRequest): Promise<NextResponse<any>> {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    try {
        const body = await request.json();
        const validation = validateJson(triggerSchema, body);
        if ("response" in validation) return validation.response;
        const { agentId, message } = validation.data;

        const agent = allAgents[agentId];
        if (!agent) {
            return NextResponse.json(
                { error: `Agent not found: ${agentId}` },
                { status: 404 }
            );
        }

        // Execute the agent
        const executionId = `exec-${crypto.randomUUID()}`;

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
