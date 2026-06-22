import type {
    QuickStartItem,
    QuickStartService,
    QuickStartSnapshot,
} from "./quick-start-service"
import { PORTFOLIO } from "../fleet/mock-portfolio"
import type { ProtocolFocus, ProtocolSummary } from "@helix/protocol"
import { filterPortfolioByFocus } from "@helix/protocol"

function flatProtocols(focus?: ProtocolFocus): ProtocolSummary[] {
    const tree = focus ? filterPortfolioByFocus(PORTFOLIO, focus) : PORTFOLIO
    return tree.flatMap((ta) => ta.programs.flatMap((p) => p.protocols))
}

/** Coarse relative-time label for the `meta` slot. */
function relativeTime(iso: string): string {
    const diffMs = Date.now() - Date.parse(iso)
    const hours = Math.round(diffMs / 3_600_000)
    if (hours < 1) return "just now"
    if (hours < 24) return `${hours}h ago`
    const days = Math.round(hours / 24)
    return `${days}d ago`
}

function buildSnapshot(focus?: ProtocolFocus): QuickStartSnapshot {
    const protocols = flatProtocols(focus)

    const resume: QuickStartItem[] = [...protocols]
        .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
        .slice(0, 3)
        .map((p) => ({
            id: `resume-${p.id}`,
            label: `${p.studyCode} · ${p.indication}`,
            meta: relativeTime(p.updatedAt),
            action: { kind: "resume-protocol", protocolId: p.id },
        }))

    const priorities: QuickStartItem[] = protocols
        .filter((p) => p.openGateCount > 0)
        .sort((a, b) => b.openGateCount - a.openGateCount)
        .slice(0, 3)
        .map((p) => ({
            id: `priority-${p.id}`,
            label: `Resolve gates — ${p.studyCode}`,
            meta: `${p.openGateCount} open`,
            action: { kind: "open-gate", protocolId: p.id },
        }))

    const suggested: QuickStartItem[] = [
        {
            id: "suggest-ph3-sap",
            label: "Draft Phase III SAP from Phase II learnings (HLX-204)",
            action: {
                kind: "suggested-intent",
                prompt: "Draft a statistical analysis plan for HLX-204-301 reusing the endpoints and power assumptions validated in HLX-204-201.",
            },
        },
        {
            id: "suggest-hfpef-feasibility",
            label: "Run feasibility on HFpEF proof-of-concept (HLX-318)",
            action: {
                kind: "suggested-intent",
                prompt: "Assess site and enrollment feasibility for HLX-318-201 in heart failure with preserved ejection fraction.",
            },
        },
        {
            id: "suggest-nsclc-eligibility",
            label: "Harmonize eligibility across HLX-551 NSCLC studies",
            action: {
                kind: "suggested-intent",
                prompt: "Compare and harmonize inclusion/exclusion criteria between HLX-551-101 and HLX-551-202.",
            },
        },
    ]

    return { resume, priorities, suggested }
}

export function createMockQuickStartService(
    focus?: ProtocolFocus,
): QuickStartService {
    return {
        async load() {
            return buildSnapshot(focus)
        },
    }
}
