import type { EvidenceQuery, EvidenceSource } from "@helix/protocol"

/** Everything the Evidence Intake surface renders. */
export interface EvidenceIntakeSnapshot {
    /** Sources surfaced by the most recent query. */
    results: EvidenceSource[]
    /** Sources the user has grounded into the protocol. */
    grounded: EvidenceSource[]
    /** True while the Perception Agent is fetching/PHI-stripping. */
    isSearching: boolean
    /** Last query text run. */
    lastQuery: string
}

/**
 * Service seam for Evidence Intake (the Perception Agent, FR-1.2). The mock
 * returns typed fixtures; a real implementation routes PHI-stripped queries to
 * PubMed / ClinicalTrials.gov over MCP. Components depend only on this seam.
 */
export interface EvidenceIntakeService {
    load(): Promise<EvidenceIntakeSnapshot>
    search(query: EvidenceQuery): Promise<EvidenceIntakeSnapshot>
    ground(sourceId: string): Promise<EvidenceIntakeSnapshot>
    unground(sourceId: string): Promise<EvidenceIntakeSnapshot>
}
