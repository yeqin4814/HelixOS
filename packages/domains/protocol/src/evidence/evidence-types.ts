// @helix/protocol — Perception Agent evidence intake (FR-1.2, NFR-1).
//
// The Perception Agent ingests external endpoints (PubMed, ClinicalTrials.gov)
// and internal source documents (Investigator Brochures). Every external fetch
// is PHI-stripped before routing (NFR-1: HIPAA/GDPR). Grounded sources become
// citations that downstream blocks reference in their AttributionSignature.

export type EvidenceSourceKind =
    | "pubmed"
    | "clinicaltrials"
    | "investigator-brochure"
    | "internal-notebook"

export type EvidenceIngestStatus =
    | "fetched"
    | "phi-stripped"
    | "grounded"
    | "rejected"

export interface EvidenceSource {
    id: string
    kind: EvidenceSourceKind
    title: string
    /** Citation token used in block attribution, e.g. "PMID:38114502", "NCT05512001". */
    citation: string
    /** One-line snippet / abstract preview. */
    snippet: string
    /** 0–100 relevance to the active protocol intent. */
    relevance: number
    status: EvidenceIngestStatus
    /** True once PHI scrubbing has run on this source (NFR-1). */
    phiStripped: boolean
    /** ISO-8601 ingest timestamp. */
    ingestedAt: string
}

export interface EvidenceQuery {
    text: string
    /** Which source endpoints to search; empty ⇒ all. */
    kinds: EvidenceSourceKind[]
}
