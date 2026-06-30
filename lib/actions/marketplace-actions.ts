"use server"

import { randomUUID } from "crypto"
import { marketplacePlatformOrchestrator } from "@/packages/core/agents/src/marketplace/marketplace-orchestrator";
import { toPlainAgentState } from "@/lib/actions/utils/plain-response";

/**
 * Server Action for Marketplace Concierge (Graph-based)
 * 
 * Invokes the Marketplace Graph to handle discovery, 
 * scoring, and help with procurement requests.
 */
export async function marketplaceConciergeAction(query: string, threadId?: string) {
    if (!query || query.trim().length < 2) {
        return { success: false, message: "Query too short" };
    }

    try {
        const effectiveThreadId = threadId?.trim() || `market-${randomUUID()}`;
        const result = await marketplacePlatformOrchestrator.generateText(query, { threadId: effectiveThreadId });
        return {
            success: true,
            text: result.text,
            state: toPlainAgentState(result.state),
            threadId: effectiveThreadId
        };
    } catch (error) {
        console.error("Marketplace Concierge Action Error:", error);
        return { success: false, message: "Marketplace analysis failed" };
    }
}
