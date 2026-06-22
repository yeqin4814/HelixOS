import type { MissionControlSnapshot } from "@helix/protocol"
import type { MissionControlService } from "./mission-service"
import { findProtocolSummary } from "../fleet/mock-portfolio"

// Typed mock fixtures for the Mission Control reference slice.

const SNAPSHOT: MissionControlSnapshot = {
    protocolTitle: "HLX-204 Resistant Hypertension — Phase II",
    kpis: {
        draftHours: 3.4,
        firstPassRatePct: 78,
        auditCoveragePct: 100,
        activeProtocols: 3,
    },
    swarm: [
        {
            agentId: "perception-agent",
            state: "idle",
            activity: "Awaiting next evidence query",
        },
        {
            agentId: "authoring-agent",
            state: "running",
            activity: "Drafting statistical analysis plan",
        },
        {
            agentId: "statistician-agent",
            state: "paused",
            activity: "Blocked on sample-size HITL gate",
        },
        {
            agentId: "compliance-agent",
            state: "idle",
            activity: "Awaiting ICH-M11 conformance pass",
        },
    ],
    branches: [
        {
            name: "main-protocol",
            isProtected: true,
            lifecycle: "in-review",
            aheadBy: 0,
            lastCommitAt: "2026-06-12T09:09:00.000Z",
        },
        {
            name: "branch-high-dose-arm",
            isProtected: false,
            lifecycle: "draft",
            aheadBy: 2,
            lastCommitAt: "2026-06-12T09:24:00.000Z",
        },
    ],
    openGateCount: 1,
}

export function createMockMissionControlService(
    protocolId?: string,
): MissionControlService {
    return {
        async load() {
            const snapshot = structuredClone(SNAPSHOT)
            const summary = findProtocolSummary(protocolId)
            if (summary) snapshot.protocolTitle = summary.title
            return snapshot
        },
    }
}
