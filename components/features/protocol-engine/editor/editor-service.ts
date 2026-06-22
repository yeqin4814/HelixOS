import type {
    AgentActivityEntry,
    HitlDecision,
    HitlGate,
    ProtocolDocument,
} from "@helix/protocol"

/**
 * Everything the Protocol Editor surface renders at a point in time.
 * The swarm is "paused" whenever `openGate` is non-null (FR-2.1).
 */
export interface ProtocolEditorSnapshot {
    document: ProtocolDocument
    /** Agent activity terminal feed (FR-1.4), newest last. */
    activity: AgentActivityEntry[]
    /** The HITL gate awaiting a human decision, or null. */
    openGate: HitlGate | null
    /** Short-term agent memory; manual edits inject here (FR-2.3). */
    agentMemory: string[]
}

/**
 * Service seam for the Protocol Editor. The mock implementation returns typed
 * fixtures; a real implementation would back this with the LangGraph swarm +
 * git-DOM document server over MCP. Components depend only on this interface,
 * so swapping mock → live is a provider swap, not a rewrite.
 */
export interface ProtocolEditorService {
    load(): Promise<ProtocolEditorSnapshot>
    /** Manually override a block's content; records a human signature + injects memory (FR-2.3). */
    overrideBlock(blockId: string, text: string): Promise<ProtocolEditorSnapshot>
    /** Resolve the currently-open HITL gate (FR-2.2). */
    decideGate(decision: HitlDecision): Promise<ProtocolEditorSnapshot>
}
