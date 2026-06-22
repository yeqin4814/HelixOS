import type { EvidenceSource } from "@helix/protocol"
import type {
    EvidenceIntakeService,
    EvidenceIntakeSnapshot,
} from "./evidence-service"

// Typed mock fixtures for the Evidence Intake reference slice. Stands in for the
// Perception Agent's PubMed / ClinicalTrials.gov / IB ingestion until the live
// MCP-backed endpoints land, behind the EvidenceIntakeService seam.

const CATALOG: EvidenceSource[] = [
    {
        id: "ev-1",
        kind: "pubmed",
        title: "Aldosterone synthase inhibition in resistant hypertension: a randomized trial",
        citation: "PMID:38114502",
        snippet: "Baxdrostat reduced systolic BP by 11 mmHg vs placebo at 12 weeks in treatment-resistant patients.",
        relevance: 96,
        status: "phi-stripped",
        phiStripped: true,
        ingestedAt: "2026-06-12T09:03:00.000Z",
    },
    {
        id: "ev-2",
        kind: "clinicaltrials",
        title: "A Study of HLX-204 in Adults With Resistant Hypertension",
        citation: "NCT05512001",
        snippet: "Phase II, randomized, double-blind; primary outcome 24-hour ambulatory systolic BP at week 12.",
        relevance: 93,
        status: "phi-stripped",
        phiStripped: true,
        ingestedAt: "2026-06-12T09:03:30.000Z",
    },
    {
        id: "ev-3",
        kind: "pubmed",
        title: "Ambulatory vs office BP as a trial endpoint: a methodological review",
        citation: "PMID:37992210",
        snippet: "24-hour ABPM reduces white-coat effect and improves power for antihypertensive trials.",
        relevance: 88,
        status: "phi-stripped",
        phiStripped: true,
        ingestedAt: "2026-06-12T09:04:00.000Z",
    },
    {
        id: "ev-4",
        kind: "investigator-brochure",
        title: "HLX-204 Investigator Brochure v3.2 — Nonclinical Pharmacology",
        citation: "IB:HLX-204/v3.2",
        snippet: "Repeat-dose toxicology supports doses up to 2× the proposed clinical maximum.",
        relevance: 82,
        status: "phi-stripped",
        phiStripped: true,
        ingestedAt: "2026-06-12T09:04:30.000Z",
    },
    {
        id: "ev-5",
        kind: "clinicaltrials",
        title: "Comparative Effectiveness of Add-on Therapies in Resistant HTN",
        citation: "NCT04880200",
        snippet: "Pragmatic RWE comparator informing the standard-of-care control arm.",
        relevance: 71,
        status: "phi-stripped",
        phiStripped: true,
        ingestedAt: "2026-06-12T09:05:00.000Z",
    },
]

function clone(s: EvidenceIntakeSnapshot): EvidenceIntakeSnapshot {
    return structuredClone(s)
}

export function createMockEvidenceIntakeService(
    _protocolId?: string,
): EvidenceIntakeService {
    const snapshot: EvidenceIntakeSnapshot = {
        results: CATALOG.map((s) => ({ ...s })),
        grounded: [],
        isSearching: false,
        lastQuery: "",
    }

    return {
        async load() {
            return clone(snapshot)
        },
        async search(query) {
            snapshot.lastQuery = query.text
            const term = query.text.trim().toLowerCase()
            const kinds = query.kinds
            snapshot.results = CATALOG.filter((s) => {
                const kindOk = kinds.length === 0 || kinds.includes(s.kind)
                const textOk =
                    term.length === 0 ||
                    s.title.toLowerCase().includes(term) ||
                    s.snippet.toLowerCase().includes(term)
                return kindOk && textOk
            }).map((s) => ({ ...s }))
            return clone(snapshot)
        },
        async ground(sourceId) {
            const source = CATALOG.find((s) => s.id === sourceId)
            if (source && !snapshot.grounded.some((g) => g.id === sourceId)) {
                snapshot.grounded = [
                    ...snapshot.grounded,
                    { ...source, status: "grounded" },
                ]
            }
            return clone(snapshot)
        },
        async unground(sourceId) {
            snapshot.grounded = snapshot.grounded.filter((g) => g.id !== sourceId)
            return clone(snapshot)
        },
    }
}
