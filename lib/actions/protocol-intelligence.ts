"use server"

import { ProtocolOrchestrator } from "@/packages/core/agents/src/protocol-engine/orchestrator";
import { revalidatePath } from "next/cache";

/**
 * Executes the full agentic flywheel loop for a protocol.
 * (Planning -> Research -> Drafting -> Review)
 */
export async function orchestrateProtocol(protocolId: string, draft: string) {
    console.log(`[INTELLIGENCE] Orchestrating protocol: ${protocolId}`);
    
    try {
        const orchestrator = new ProtocolOrchestrator();
        
        // This invokes the LangGraph state machine
        const result = await orchestrator.process({
            draft,
            threadId: protocolId
        });

        // Strip the raw LangGraph `state` — it holds LangChain message class
        // instances (AIMessage[]) that cannot cross the Server→Client boundary
        // (RSC only serializes plain objects). The client slice consumes only
        // the plain fields below.
        const { state: _state, ...serializable } = result;

        return {
            success: true,
            data: serializable
        };
    } catch (error: any) {
        console.error("[INTELLIGATION ERROR]", error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Suggests a PICO framework based on a one-line research objective.
 * (Fast path for the initial planning stage)
 */
export async function suggestPicoFramework(objective: string) {
    // This could call a specialized tool or a lighter version of the graph
    // For now, we'll use the orchestrator's initial nodes
    const orchestrator = new ProtocolOrchestrator();
    const result = await orchestrator.process({
        draft: objective,
        threadId: `temp-${Date.now()}`
    });

    return result.pico;
}
