export type SearchStrategy = 'helix-weighted' | 'clinical-first' | 'impact-factor' | 'recent-only' | 'regulatory-first' | 'semantic-deep'

export interface ResearchAnalytics {
  citations?: number
  impactFactor?: number
  methodology?: string
  confidence?: number
  weights: {
    recency: number
    authority: number
    semantic_fit: number
    clinical_impact: number
  }
}

export interface FindingCard {
  id: string
  type: 'publication' | 'clinical_trial' | 'patent' | 'grant' | 'dataset'
  title: string
  authors?: string
  source: string
  year?: number
  relevance: number
  findings: string
  entities: string[]
  url?: string
  nctId?: string
  status?: string
  analytics?: ResearchAnalytics
  createdAt?: Date
}

export interface ResearchNotebook {
  id: string
  name: string
  description?: string
  findings: FindingCard[]
  nativeNotes?: NativeResearchNote[]
  wikiSections?: WikiSection[]
  createdAt: Date
}

export interface WikiSection {
  id: string
  title: string
  content: string
  sourceIds: string[]
  agentId?: string
  updatedAt: Date
}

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

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export interface SynthesisInsight {
  id: string
  title: string
  insight: string
  relevance?: number
  evidenceIds?: string[]
}

export interface SearchParams {
  searchTerms: string[]
  evidenceLevel: string // "RCT" | "meta-analysis" | "observational" | "any"
  population: string    // "adults" | "children" | "elderly" | "any"
  timeHorizon: string   // "last 5 years" | "last 1 year" | "any"
  studyDesign: string   // "randomized controlled trial" | "observational" | "any"
}

export interface PubMedResult {
  pmid: string
  title: string
  authors: string[]
  journal: string
  publicationYear: number
  abstract: string
  doi?: string
  url: string
  evidenceLevel: string // inferred from keywords
}
