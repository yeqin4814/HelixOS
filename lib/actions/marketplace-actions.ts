"use server"

import { marketplacePlatformOrchestrator } from "@/packages/core/agents/src/marketplace/marketplace-orchestrator";

/**
 * Server Action for Marketplace Concierge (Graph-based)
 * 
 * Invokes the Marketplace Graph to handle discovery, 
 * scoring, and help with procurement requests.
 */
export async function marketplaceConciergeAction(query: string, threadId: string = "default-market") {
    if (!query || query.trim().length < 2) {
        return { success: false, message: "Query too short" };
    }

    try {
        const result = await marketplacePlatformOrchestrator.generateText(query, threadId);
        return {
            success: true,
            text: result.text,
            state: result.state
        };
    } catch (error) {
        console.error("Marketplace Concierge Action Error:", error);
        return { success: false, message: "Marketplace analysis failed" };
    }
}
