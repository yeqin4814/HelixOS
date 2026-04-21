"use server";

import { runAgenticDQM as internalRunAgenticDQM } from "./agentic-dqm-agent";
import { AgenticDQMRequest, AgenticDQMResponse } from "./types";

/**
 * Server Action wrapper for Agentic DQM Agent.
 * Ensures that the AI SDK code runs on the server side.
 */
export async function runAgenticDQMAction(request: AgenticDQMRequest): Promise<AgenticDQMResponse> {
    try {
        console.log("[Server Action] Running Agentic DQM with request:", request.type);
        const result = await internalRunAgenticDQM(request);
        return result;
    } catch (error) {
        console.error("[Server Action] Error running Agentic DQM:", error);
        throw new Error(error instanceof Error ? error.message : "Failed to execute Agentic DQM action.");
    }
}
