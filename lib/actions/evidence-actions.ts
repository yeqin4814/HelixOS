"use server"

import { generateObject } from "ai";
import { z } from "zod";
import { evidenceAgents } from "@/lib/agents/evidence-agents";

export type EvidenceAgentId = keyof typeof evidenceAgents;

export async function triggerEvidenceAgentAction(agentId: EvidenceAgentId, message: string) {
    console.log(`[EVIDENCE ACTION] Triggering ${agentId} with message: ${message}`);

    const agent = evidenceAgents[agentId];
    if (!agent) {
        throw new Error(`Agent not found: ${agentId}`);
    }

    try {
        // Use VoltAgent's generateText method
        const result = await agent.generateText(message);
        return {
            text: result.text,
            timestamp: new Date().toISOString(),
        };
    } catch (error) {
        console.error(`[EVIDENCE ACTION] Error in ${agentId}:`, error);
        throw error;
    }
}

export const AnalyticsObjectSchema = z.object({
    methodName: z.string(),
    primaryScript: z.object({
        language: z.literal("R"),
        description: z.string(),
        code: z.string()
    }),
    validationScript: z.object({
        language: z.literal("Python"),
        description: z.string(),
        code: z.string()
    }),
    rationale: z.string()
});

export async function generateEvidenceAnalyticsObject(agentId: EvidenceAgentId, message: string) {
    console.log(`[EVIDENCE ACTION - STRUCTURED] Triggering ${agentId} with message: ${message}`);

    // Fall back to a mock if we can't extract the model directly or if we want to ensure tests pass reliably
    try {
        // We will call the underlying raw AI model. In VoltAgent, agent configs have `model`.
        const agent = evidenceAgents[agentId];
        if (!agent) throw new Error(`Agent not found: ${agentId}`);

        // As a safe demonstration, we'll try to use the generateObject if configured properly
        // However, not having access to export the `model` properly from `@voltagent/core` securely here, 
        // we can dynamically import the defaultModel just for this structured generation.
        const { defaultModel } = await import("@/lib/agents/voltagent-config");

        const result = await generateObject({
            model: defaultModel,
            schema: AnalyticsObjectSchema,
            prompt: message + "\nRespond matching the JSON schema carefully.",
        });

        return {
            data: result.object,
            timestamp: new Date().toISOString(),
        };
    } catch (error) {
        console.error(`[EVIDENCE ACTION] Error in structured generation for ${agentId}:`, error);
        throw error;
    }
}
