export type NativeNoteSourceType = 'upload' | 'url' | 'manual'

export interface NativeResearchNote {
    id: string
    notebookId: string
    title: string
    content: string
    sourceType: NativeNoteSourceType
    sourceLabel?: string
    sourceUrl?: string
    fileName?: string
    mimeType?: string
    nativeMetadata?: Record<string, unknown>
    createdAt: Date
    updatedAt: Date
}

export interface ResearchAnalytics {
    citations?: number
    impactFactor?: number
    methodology?: string
    confidence?: number
    confirmations?: number
    superseded_by?: string
    weights: {
        recency: number
        authority: number
        semantic_fit: number
        clinical_impact: number
    }
}

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'DISPUTED' | 'OVERRIDE'

export interface VerificationHistoryEntry {
    timestamp: string
    decision: string
    reasoning: string
}

export type NonEmptyArray<T> = [T, ...T[]]

export interface FindingCard {
    id: string
    type: 'publication' | 'clinical_trial' | 'patent' | 'grant' | 'dataset'
    title: string
    authors?: string
    source: string
    sources?: string[] // multi-source attribution (e.g., ['PubMed', 'Cochrane'] for deduplicated results)
    year?: number
    relevance: number
    findings: string
    entities: string[]
    url?: string
    nctId?: string
    status?: string
    analytics?: ResearchAnalytics
    vault?: 'personal' | 'foundry'
    createdAt?: Date
}

export interface WikiSection {
    id: string
    title: string
    content: string
    sourceIds: NonEmptyArray<string>
    agentId?: string
    updatedAt: Date
    sectionType?: 'SUMMARY' | 'PROFILE' | 'SOP' | 'INSIGHT'
    confidenceScore?: number
    uncertaintyNotes?: string
    reasoning?: string
    verificationStatus?: VerificationStatus
    verificationHistory?: VerificationHistoryEntry[]
    createdAt?: Date
    notebookId?: string
    metadata?: {
        confidence: number
        lastUpdated: string
        sourcesCount: number
    }
    linkedSectionIds?: string[]
}

export function isValidWikiSection(section: Partial<WikiSection>): section is WikiSection {
    return !!(
        section.id &&
        section.title &&
        section.content &&
        Array.isArray(section.sourceIds) &&
        section.sourceIds.length > 0 &&
        section.updatedAt
    )
}

export interface GraphNode {
    id: string
    type: 'FINDING' | 'SECTION'
    label: string
    val?: number
    color?: string
}

export interface GraphEdge {
    id: string
    source: string
    target: string
    type: 'CONTAINS' | 'REFERENCES' | 'SIMILAR' | 'EVIDENCE_FOR' | 'SEMANTIC_LATENT'
    weight?: number
    metadata?: any
}

export interface GraphData {
    nodes: GraphNode[]
    links: GraphEdge[]
}

export interface ResearchNotebook {
    id: string
    name: string
    description?: string
    findings: FindingCard[]
    nativeNotes?: NativeResearchNote[]
    wikiSections?: WikiSection[]
    graphData?: GraphData
    createdAt: Date
}
