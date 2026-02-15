"use server"

import { evidenceAgents } from "@/lib/agents/evidence-agents";

export async function triggerEvidenceAgentAction(agentId: string, message: string) {
    console.log(`[EVIDENCE ACTION] Triggering ${agentId} with message: ${message}`);

    const agent = (evidenceAgents as any)[agentId];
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
