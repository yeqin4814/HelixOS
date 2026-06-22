import type {
    AgentActivityEntry,
    HitlDecision,
    ProtocolBlock,
    ProtocolDocument,
} from "@helix/protocol"
import type {
    ProtocolEditorService,
    ProtocolEditorSnapshot,
} from "./editor-service"
import { findProtocolSummary } from "../fleet/mock-portfolio"

// Typed mock fixtures for the Protocol Editor reference slice. These stand in
// for the git-DOM document server + agent swarm until the real backend lands.
// They exist behind the ProtocolEditorService seam so swapping in live data is
// a provider change only.

const BASE_TS = "2026-06-12T09:00:00.000Z"

function ts(minutesAfter: number): string {
    return new Date(Date.parse(BASE_TS) + minutesAfter * 60_000).toISOString()
}

const INITIAL_BLOCKS: ProtocolBlock[] = [
    {
        id: "blk-title",
        kind: "section-heading",
        level: 1,
        text: "A Phase II Randomized Trial of HLX-204 in Resistant Hypertension",
        attribution: {
            agentId: "authoring-agent",
            modelEngine: "reasoning-tier",
            sourceCitation: "NCT05512001",
            timestamp: ts(2),
        },
    },
    {
        id: "blk-background",
        kind: "paragraph",
        text: "Resistant hypertension affects an estimated 10–20% of treated hypertensive adults and is associated with elevated cardiovascular risk. HLX-204 is a selective aldosterone synthase inhibitor evaluated here against standard-of-care add-on therapy.",
        attribution: {
            agentId: "perception-agent",
            modelEngine: "reasoning-tier",
            sourceCitation: "PMID:38114502",
            timestamp: ts(4),
        },
    },
    {
        id: "blk-inclusion",
        kind: "criteria",
        text: "Inclusion: adults 18–75 with office systolic BP ≥ 140 mmHg despite ≥ 3 antihypertensive agents (including a diuretic) at maximally tolerated doses for ≥ 4 weeks.",
        attribution: {
            agentId: "authoring-agent",
            modelEngine: "reasoning-tier",
            sourceCitation: "ICH-M11 §6.2",
            timestamp: ts(6),
        },
    },
    {
        id: "blk-primary-endpoint",
        kind: "endpoint",
        text: "Primary endpoint: change in mean 24-hour ambulatory systolic blood pressure from baseline to week 12.",
        attribution: {
            agentId: "authoring-agent",
            modelEngine: "reasoning-tier",
            sourceCitation: "PMID:37992210",
            timestamp: ts(7),
        },
    },
    {
        id: "blk-sample-size",
        kind: "statistical",
        text: "Sample size: 220 subjects (110 per arm) provide 90% power to detect a 5 mmHg between-arm difference (SD 12 mmHg, two-sided α = 0.05), inflated for a 12% predicted dropout rate.",
        attribution: {
            agentId: "statistician-agent",
            modelEngine: "reasoning-tier",
            sourceCitation: "power-sim/run-4471",
            timestamp: ts(9),
        },
    },
]

const INITIAL_ACTIVITY: AgentActivityEntry[] = [
    {
        id: "act-1",
        agentId: "perception-agent",
        kind: "tool-call",
        label: "pubmed.search",
        detail: "query: resistant hypertension aldosterone synthase inhibitor",
        timestamp: ts(3),
    },
    {
        id: "act-2",
        agentId: "perception-agent",
        kind: "api-response",
        label: "PubMed → 42 records",
        detail: "Top hit PMID:38114502 ranked for background grounding.",
        timestamp: ts(4),
    },
    {
        id: "act-3",
        agentId: "authoring-agent",
        kind: "reasoning",
        label: "Drafted inclusion criteria from ICH-M11 template",
        detail: "Aligned diuretic-on-board requirement with resistant-HTN definition.",
        timestamp: ts(6),
    },
    {
        id: "act-4",
        agentId: "statistician-agent",
        kind: "tool-call",
        label: "python.power_analysis",
        detail: "two-sample t, δ=5, SD=12, α=0.05, power=0.90",
        timestamp: ts(8),
    },
    {
        id: "act-5",
        agentId: "statistician-agent",
        kind: "gate",
        label: "Paused: statistical boundary awaiting approval",
        detail: "n=220 (110/arm) with 12% dropout inflation.",
        timestamp: ts(9),
    },
]

function clone(snapshot: ProtocolEditorSnapshot): ProtocolEditorSnapshot {
    return structuredClone(snapshot)
}

function buildInitialSnapshot(protocolTitle?: string): ProtocolEditorSnapshot {
    const document: ProtocolDocument = {
        id: "proto-hlx204",
        title: protocolTitle ?? "HLX-204 Resistant Hypertension — Phase II",
        branch: "main-protocol",
        blocks: INITIAL_BLOCKS.map((b) => ({ ...b })),
    }
    return {
        document,
        activity: INITIAL_ACTIVITY.map((a) => ({ ...a })),
        openGate: {
            id: "gate-stat-1",
            kind: "statistical-boundary",
            title: "Sample size & power boundary",
            summary:
                "The Statistician Agent fixed n=220 (110/arm) for 90% power at a 5 mmHg effect, inflated for 12% dropout. Approve to continue, regenerate with tweaks, or override the figure.",
            blockIds: ["blk-sample-size"],
        },
        agentMemory: [],
    }
}

/**
 * In-memory mock backing a single editor session. Mutates a private snapshot
 * and returns deep clones so React state updates are referentially safe.
 */
export function createMockProtocolEditorService(
    protocolId?: string,
): ProtocolEditorService {
    const snapshot = buildInitialSnapshot(findProtocolSummary(protocolId)?.title)
    let seq = INITIAL_ACTIVITY.length

    const nextActivityId = () => `act-${++seq}`

    return {
        async load() {
            return clone(snapshot)
        },

        async overrideBlock(blockId, text) {
            const block = snapshot.document.blocks.find((b) => b.id === blockId)
            if (block) {
                // FR-4.1: do not erase provenance — stamp a new human signature.
                block.text = text
                block.humanEdited = true
                block.attribution = {
                    agentId: "human",
                    modelEngine: "human-authored",
                    sourceCitation: null,
                    timestamp: new Date().toISOString(),
                }
                // FR-2.3: manual edits inject into agent short-term memory.
                snapshot.agentMemory = [
                    ...snapshot.agentMemory,
                    `Manual override of ${blockId}: "${text}"`,
                ]
                snapshot.activity = [
                    ...snapshot.activity,
                    {
                        id: nextActivityId(),
                        agentId: "human",
                        kind: "reasoning",
                        label: `Human overrode ${blockId}`,
                        detail: "Edit injected into agent short-term memory.",
                        timestamp: new Date().toISOString(),
                    },
                ]
            }
            return clone(snapshot)
        },

        async decideGate(decision: HitlDecision) {
            const gate = snapshot.openGate
            if (gate && gate.id === decision.gateId) {
                const detail =
                    decision.kind === "regenerate"
                        ? `Prompt tweak: "${decision.payload ?? ""}"`
                        : decision.kind === "override"
                          ? `Override: "${decision.payload ?? ""}"`
                          : "Draft approved at gate."

                snapshot.activity = [
                    ...snapshot.activity,
                    {
                        id: nextActivityId(),
                        agentId: "human",
                        kind: "gate",
                        label: `Gate ${gate.kind} → ${decision.kind}`,
                        detail,
                        timestamp: new Date().toISOString(),
                    },
                ]

                if (decision.kind === "override" && decision.payload) {
                    const target = snapshot.document.blocks.find(
                        (b) => b.id === gate.blockIds[0],
                    )
                    if (target) {
                        target.text = decision.payload
                        target.humanEdited = true
                        target.attribution = {
                            agentId: "human",
                            modelEngine: "human-authored",
                            sourceCitation: null,
                            timestamp: new Date().toISOString(),
                        }
                    }
                }

                if (decision.kind === "regenerate" && decision.payload) {
                    snapshot.agentMemory = [
                        ...snapshot.agentMemory,
                        `Regenerate ${gate.kind}: ${decision.payload}`,
                    ]
                }

                // Resolving the gate releases the pause.
                snapshot.openGate = null
            }
            return clone(snapshot)
        },
    }
}
