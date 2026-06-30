"use server"

import { searchPlatformOrchestrator } from "@/packages/core/agents/src/search/search-orchestrator";
import { toPlainAgentState } from "@/lib/actions/utils/plain-response";

/**
 * Server Action for Global Search
 * 
 * Invokes the Search Platform Orchestrator to handle discovery,
 * recommendation, and federation requests.
 */
export async function searchGlobalAction(query: string) {
    if (!query || query.trim().length < 2) {
        return { success: false, message: "Query too short" };
    }

    try {
        const result = await searchPlatformOrchestrator.generateText(query);
        return {
            success: true,
            text: result.text,
            state: toPlainAgentState(result.state)
        };
    } catch (error) {
        console.error("Search Action Error:", error);
        return { success: false, message: "Search failed" };
    }
}
