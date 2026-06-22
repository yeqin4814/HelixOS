// @helix/protocol — git-style JSON Document Object Model (FR-3.1, FR-4.1).
//
// Every block carries an immutable AttributionSignature so downstream PDF
// exports retain 100% traceability (KPI: Audit Trail Coverage; NFR-1 / 21 CFR
// Part 11). Signatures are never mutated in place — a human override records a
// new human-authored signature rather than erasing the agent's.

/** Who authored a block. "human" is the only non-agent author. */
export type AgentId =
    | "perception-agent"
    | "authoring-agent"
    | "statistician-agent"
    | "compliance-agent"
    | "human"

/** Model engine that produced a block (or "human-authored" for manual edits). */
export type ModelEngine = "reasoning-tier" | "fast-tier" | "human-authored"

/**
 * Immutable provenance stamped on every generated block (FR-4.1).
 * Embeds Agent ID, Model Engine, Source Citation, and Timestamp.
 */
export interface AttributionSignature {
    agentId: AgentId
    modelEngine: ModelEngine
    /** PMID / NCT id / IB reference backing this block; null for human edits. */
    sourceCitation: string | null
    /** ISO-8601 creation timestamp. */
    timestamp: string
}

export type ProtocolBlockKind =
    | "section-heading"
    | "paragraph"
    | "bullet"
    | "criteria"
    | "endpoint"
    | "statistical"

export interface ProtocolBlock {
    id: string
    kind: ProtocolBlockKind
    text: string
    /** Heading depth for section-heading blocks. */
    level?: 1 | 2 | 3
    /** Immutable provenance (FR-4.1). */
    attribution: AttributionSignature
    /** True once a human has manually overridden agent content (FR-2.3). */
    humanEdited?: boolean
}

export interface ProtocolDocument {
    id: string
    title: string
    /** Active branch name, e.g. "main-protocol" or "branch-high-dose-arm". */
    branch: string
    blocks: ProtocolBlock[]
}
