import type { ProtocolSummary, TherapeuticArea } from "@helix/protocol"

// Single source of truth for the MOCK program portfolio. Both the fleet service
// and the protocol-scoped tool mocks resolve protocol identity from here so ids
// and titles stay consistent across surfaces. Swapping to a live backend
// replaces this catalog with real queries behind the same service seams.

export const PORTFOLIO: TherapeuticArea[] = [
    {
        id: "ta-cardiometabolic",
        name: "Cardiometabolic",
        programs: [
            {
                id: "prog-hlx-204",
                compoundCode: "HLX-204",
                name: "HLX-204 — Resistant Hypertension",
                protocols: [
                    {
                        id: "hlx-204-101",
                        studyCode: "HLX-204-101",
                        title: "HLX-204 First-in-Human SAD/MAD — Phase I",
                        phase: "phase-1",
                        indication: "Healthy volunteers",
                        lifecycle: "approved",
                        openGateCount: 0,
                        activeAgents: [],
                        updatedAt: "2026-05-28T14:02:00.000Z",
                    },
                    {
                        id: "hlx-204-201",
                        studyCode: "HLX-204-201",
                        title: "HLX-204 Resistant Hypertension — Phase II",
                        phase: "phase-2",
                        indication: "Resistant hypertension",
                        lifecycle: "in-review",
                        openGateCount: 1,
                        activeAgents: ["authoring-agent", "statistician-agent"],
                        updatedAt: "2026-06-12T09:24:00.000Z",
                    },
                    {
                        id: "hlx-204-301",
                        studyCode: "HLX-204-301",
                        title: "HLX-204 Pivotal Outcomes — Phase III",
                        phase: "phase-3",
                        indication: "Resistant hypertension",
                        lifecycle: "draft",
                        openGateCount: 3,
                        activeAgents: ["perception-agent", "authoring-agent"],
                        updatedAt: "2026-06-11T17:40:00.000Z",
                    },
                ],
            },
            {
                id: "prog-hlx-318",
                compoundCode: "HLX-318",
                name: "HLX-318 — Heart Failure",
                protocols: [
                    {
                        id: "hlx-318-201",
                        studyCode: "HLX-318-201",
                        title: "HLX-318 HFpEF Proof-of-Concept — Phase II",
                        phase: "phase-2",
                        indication: "Heart failure (preserved EF)",
                        lifecycle: "draft",
                        openGateCount: 2,
                        activeAgents: ["perception-agent"],
                        updatedAt: "2026-06-10T11:15:00.000Z",
                    },
                ],
            },
        ],
    },
    {
        id: "ta-oncology",
        name: "Oncology",
        programs: [
            {
                id: "prog-hlx-551",
                compoundCode: "HLX-551",
                name: "HLX-551 — NSCLC",
                protocols: [
                    {
                        id: "hlx-551-101",
                        studyCode: "HLX-551-101",
                        title: "HLX-551 Dose-Escalation — Phase Ib",
                        phase: "phase-1b",
                        indication: "Advanced solid tumors",
                        lifecycle: "in-review",
                        openGateCount: 1,
                        activeAgents: ["statistician-agent", "compliance-agent"],
                        updatedAt: "2026-06-12T08:05:00.000Z",
                    },
                    {
                        id: "hlx-551-202",
                        studyCode: "HLX-551-202",
                        title: "HLX-551 Second-Line NSCLC — Phase II",
                        phase: "phase-2",
                        indication: "2L non-small-cell lung cancer",
                        lifecycle: "draft",
                        openGateCount: 4,
                        activeAgents: ["perception-agent", "authoring-agent"],
                        updatedAt: "2026-06-09T16:30:00.000Z",
                    },
                ],
            },
        ],
    },
]

/** Flattened protocol lookup by id (mock identity resolution for scoped tools). */
export function findProtocolSummary(
    protocolId: string | null | undefined,
): ProtocolSummary | null {
    if (!protocolId) return null
    for (const ta of PORTFOLIO) {
        for (const program of ta.programs) {
            const protocol = program.protocols.find((p) => p.id === protocolId)
            if (protocol) return protocol
        }
    }
    return null
}
