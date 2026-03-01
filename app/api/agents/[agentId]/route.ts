/**
 * Single Agent API Route
 * 
 * GET /api/agents/[agentId] - Get agent details
 * POST /api/agents/[agentId] - Chat with agent
 */

import { NextRequest, NextResponse } from 'next/server';
import { platformAgents, PlatformAgentId, getAgentMetadata as getPlatformMetadata } from '@/lib/agents/platform-agents';
import { evidenceAgents } from '@/lib/agents/evidence-agents';
import { SubAgent } from '@/lib/agents/types';
import { Agent } from '@voltagent/core';
import { z } from "zod";
import { requireAuthenticated, validateJson } from "@/lib/api/route-security";

// Merge all available agents
const allAgents: Record<string, Agent> = {
    ...platformAgents,
    ...evidenceAgents,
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
        subAgentCount: agent.getSubAgents().length,
    };
}

export interface AgentDetailResponse {
    id: string;
    name: string;
    purpose: string;
    status: 'active' | 'idle' | 'error';
    subAgents: SubAgent[];
}

export interface ChatRequest {
    message: string;
    conversationId?: string;
}

export interface ChatResponse {
    response: string;
    conversationId: string;
    timestamp: string;
}

const chatRequestSchema = z.object({
    message: z.string().min(1),
    conversationId: z.string().optional(),
});
const ENABLE_AGENT_MOCK_FALLBACK = process.env.ENABLE_AGENT_MOCK_FALLBACK === "true";

/**
 * Extract name from SubAgentConfig (handles both Agent and config objects)
 */
function extractSubAgentInfo(subAgentConfig: unknown, index: number, parentId: string): SubAgent {
    // Type guard: check if it's an Agent instance (has 'name' directly)
    if (subAgentConfig && typeof subAgentConfig === 'object') {
        const config = subAgentConfig as Record<string, unknown>;

        // If it's a config object with 'agent' property
        if ('agent' in config && config.agent && typeof config.agent === 'object') {
            const agent = config.agent as Record<string, unknown>;
            return {
                id: `${parentId}-sub-${index}`,
                parentAgentId: parentId,
                name: (agent.name as string) || `Sub-Agent ${index + 1}`,
                role: (agent.purpose as string) || '',
                description: '',
                status: 'active',
                lastHeartbeat: new Date(),
                errorCount: 0,
                version: '1.0.0',
            };
        }

        // If it's an Agent instance directly
        if ('name' in config) {
            return {
                id: `${parentId}-sub-${index}`,
                parentAgentId: parentId,
                name: (config.name as string) || `Sub-Agent ${index + 1}`,
                role: (config.purpose as string) || '',
                description: '',
                status: 'active',
                lastHeartbeat: new Date(),
                errorCount: 0,
                version: '1.0.0',
            };
        }
    }

    // Fallback
    return {
        id: `${parentId}-sub-${index}`,
        parentAgentId: parentId,
        name: `Sub-Agent ${index + 1}`,
        role: '',
        description: '',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.0.0',
    };
}

/**
 * GET /api/agents/[agentId]
 * Get detailed information about a specific agent
 */
export async function GET(
    request: NextRequest,
    context: { params: Promise<{ agentId: string }> }
): Promise<NextResponse<any>> {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    const { agentId } = await context.params;

    const agent = allAgents[agentId];
    if (!agent) {
        return NextResponse.json(
            { error: `Agent not found: ${agentId}` },
            { status: 404 }
        );
    }

    const metadata = getMetadata(agentId);

    // Map sub-agents to our type format
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const subAgentConfigs = (agent as any).getSubAgents ? (agent as any).getSubAgents() : [];
    const subAgents: SubAgent[] = subAgentConfigs.map((config: unknown, index: number) =>
        extractSubAgentInfo(config, index, agentId)
    );

    return NextResponse.json({
        id: agentId,
        name: metadata.name,
        purpose: metadata.purpose,
        status: 'active',
        subAgents,
    });
}

/**
 * POST /api/agents/[agentId]
 * Chat with a specific agent
 */
export async function POST(
    request: NextRequest,
    context: { params: Promise<{ agentId: string }> }
): Promise<NextResponse<any>> {
    const authResult = await requireAuthenticated(request);
    if ("response" in authResult) return authResult.response;

    try {
        const { agentId } = await context.params;
        const body = await request.json();
        const validation = validateJson(chatRequestSchema, body);
        if ("response" in validation) return validation.response;
        const { message, conversationId } = validation.data;

        const agent = allAgents[agentId];
        if (!agent) {
            return NextResponse.json(
                { error: `Agent not found: ${agentId}` },
                { status: 404 }
            );
        }

        const resolvedConversationId = conversationId || `conv-${crypto.randomUUID()}`;
        const response = await (agent as any).generateText(message, {
            sessionId: resolvedConversationId,
            userId: authResult.user.id || authResult.user.email || "unknown-user",
        });

        return NextResponse.json({
            response: response.text,
            conversationId: resolvedConversationId,
            timestamp: new Date().toISOString(),
        });

    } catch (error: unknown) {
        console.error('Agent chat error:', error);

        if (ENABLE_AGENT_MOCK_FALLBACK) {
            // Initialize fallback agent if primary fails
            const { agentId } = await context.params;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            console.warn(`[API] Agent ${agentId} failed with error: ${(error as any).message}. Activating mock fallback.`);

            // Mock fallback responses based on agent ID
            if (agentId === 'protocol-agent') {
                return NextResponse.json({
                    response: JSON.stringify({
                        studyName: "Emulated Trial: GLP-1 vs SGLT2 in T2D",
                        eligibilityCriteria: ["Age ≥ 18 years", "T2D Diagnosis", "New user of GLP-1 or SGLT2"],
                        intervention: "GLP-1 Receptor Agonists",
                        comparator: "SGLT2 Inhibitors",
                        outcome: "3-point MACE (Stroke, MI, CV Death)",
                        causalEstimand: "Check 1: ITT Effect\nCheck 2: Per-Protocol Effect"
                    }),
                    conversationId: "mock-conv-123",
                    timestamp: new Date().toISOString(),
                });
            }

            if (agentId === 'governance-agent') {
                return NextResponse.json({
                    response: JSON.stringify({
                        overall: 88,
                        completeness: 85,
                        accuracy: 92,
                        coverage: 87,
                        reasoning: "The IQVIA dataset shows strong alignment with the T2D specific use case requirements. Coverage is high for core therapeutic domains, though some minor completeness gaps were identified in historical records."
                    }),
                    conversationId: "mock-gov-123",
                    timestamp: new Date().toISOString(),
                });
            }

            return NextResponse.json({
                response: "I apologize, but I'm currently experiencing high traffic. Please try again later.",
                conversationId: `mock-${crypto.randomUUID()}`,
                timestamp: new Date().toISOString(),
            });
        }

        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Chat failed' },
            { status: 500 }
        );
    }
}
