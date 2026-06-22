// @helix/protocol — Mission Control overview (KPIs + swarm + branch status).
//
// Surfaces the PRD's KPIs (§6) and the live multi-agent swarm state. The
// flywheel landing answers "where does this protocol stand?" at a glance.

import type { AgentId } from "../dom/block-types"
import type { LifecycleState } from "../lifecycle/lifecycle-types"

export interface ProtocolKpis {
    /** Median draft-generation time in hours (target < 4h, PRD §6). */
    draftHours: number
    /** % of AI drafts needing zero core restructuring (first-pass review rate). */
    firstPassRatePct: number
    /** % of downstream blocks with full attribution coverage (target 100%). */
    auditCoveragePct: number
    /** Count of protocols currently in the workspace. */
    activeProtocols: number
}

export type SwarmAgentState = "idle" | "running" | "paused" | "blocked"

export interface SwarmAgentStatus {
    agentId: AgentId
    state: SwarmAgentState
    /** Current activity headline, e.g. "Running power analysis". */
    activity: string
}

export interface MissionBranchSummary {
    name: string
    isProtected: boolean
    lifecycle: LifecycleState
    /** Commits ahead of the trunk. */
    aheadBy: number
    /** ISO-8601 last-commit timestamp. */
    lastCommitAt: string
}

export interface MissionControlSnapshot {
    protocolTitle: string
    kpis: ProtocolKpis
    swarm: SwarmAgentStatus[]
    branches: MissionBranchSummary[]
    /** Count of HITL gates awaiting a human decision (FR-2). */
    openGateCount: number
}
