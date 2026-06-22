// @helix/protocol — agent activity log entries (FR-1.4).
//
// The activity terminal displays real-time reasoning logs, tool calls, and API
// responses streamed from the multi-agent swarm.

import type { AgentId } from "../dom/block-types"

export type AgentActivityKind =
    | "reasoning"
    | "tool-call"
    | "api-response"
    | "gate"
    | "error"

export interface AgentActivityEntry {
    id: string
    agentId: AgentId
    kind: AgentActivityKind
    /** One-line headline — tool name, thought summary, or gate label. */
    label: string
    /** Optional body — reasoning text or API payload preview. */
    detail?: string
    /** ISO-8601 timestamp. */
    timestamp: string
}
