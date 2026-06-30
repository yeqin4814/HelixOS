"use server"

import { semanticPlatformOrchestrator } from "@/packages/core/agents/src/semantic/semantic-orchestrator";
import { toPlainAgentState } from "@/lib/actions/utils/plain-response";

/**
 * Server Action for Marketplace Semantic Concierge
 * 
 * Invokes the Semantic Platform Orchestrator to handle 
 * product ROI projections, vendor risk analysis, and 
 * marketplace use-case synthesis.
 */
export async function semanticMarketplaceAction(query: string) {
    if (!query || query.trim().length < 2) {
        return { success: false, message: "Query too short" };
    }

    try {
        const result = await semanticPlatformOrchestrator.generateText(query);
        return {
            success: true,
            text: result.text,
            state: toPlainAgentState(result.state)
        };
    } catch (error) {
        console.error("Marketplace Semantic Action Error:", error);
        return { success: false, message: "Semantic analysis failed" };
    }
}
