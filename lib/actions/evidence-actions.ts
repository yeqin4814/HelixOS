"use server"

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
