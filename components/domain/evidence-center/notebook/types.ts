export interface NoteMetadata {
    status?: 'pending' | 'finalized' | 'flagged' | 'conflict'
    pillar?: 'Baseline' | 'Endpoints' | 'Analytics' | 'Rationale'
    confidence?: number
    source_engine?: string
    thread_id?: string
    conflict_reason?: string
    analyzed_at?: string
    is_mapped?: boolean
    citations?: any[]
    pico_mapping?: {
        population?: string
        intervention?: string
        comparator?: string
        outcome?: string
    }
}

export interface Note {
    id: string
    title: string
    content: string
    createdAt: string
    source: "user" | "agent"
    tags?: string[]
    metadata?: NoteMetadata
}

export type NotebookTab = "library" | "mapping" | "missions"
