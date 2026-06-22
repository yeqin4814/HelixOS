// @helix/protocol — git-style version control over the JSON-DOM (FR-3, FR-4.2).
//
// Branches (FR-3.2) hold an ordered list of atomic commits (FR-3.1). Each commit
// records the block-level diff it introduced (FR-3.3) plus an AI-generated
// natural-language Semantic Summary (FR-4.2). Commits are immutable — the trail
// is append-only for 21 CFR Part 11 readiness (NFR-1).

import type { AgentId } from "../dom/block-types"

export type BlockDiffKind = "insert" | "delete" | "modify"

export interface BlockDiff {
    blockId: string
    kind: BlockDiffKind
    /** Prior text for delete/modify; null for insert. */
    before: string | null
    /** New text for insert/modify; null for delete. */
    after: string | null
}

export interface SemanticSummary {
    /** Natural-language translation of the raw diff (FR-4.2). */
    text: string
    /** Agent that authored the change, or "human". */
    authorId: AgentId
}

export interface ProtocolCommit {
    id: string
    /** Short hash shown in the UI, e.g. "a3f29c1". */
    shortHash: string
    branch: string
    /** Parent commit id; null for the branch root. */
    parentId: string | null
    message: string
    authorId: AgentId
    authorName: string
    /** ISO-8601 commit timestamp. */
    timestamp: string
    /** Block-level changes introduced by this commit. */
    diffs: BlockDiff[]
    /** AI-generated plain-language summary of `diffs` (FR-4.2). */
    semanticSummary: SemanticSummary
}

export interface ProtocolBranch {
    name: string
    /** Branch this was forked from; null for the trunk. */
    baseBranch: string | null
    /** Head commit id. */
    headCommitId: string
    /** True for the protected trunk (e.g. "main-protocol"). */
    isProtected: boolean
}
