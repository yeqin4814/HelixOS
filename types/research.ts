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
  sourceId?: string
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
  intentManifest?: string
  graphData?: GraphData
  createdAt: Date
}

export interface WikiSection {
  id: string
  title: string
  content: string
  sourceIds: string[]
  agentId?: string
  sectionType?: 'SUMMARY' | 'PROFILE' | 'SOP' | 'INSIGHT'
  confidenceScore?: number
  uncertaintyNotes?: string
  metadata?: {
    confidence: number
    lastUpdated: string
    sourcesCount: number
  }
  updatedAt: Date
  linkedSectionIds?: string[]
}

export interface GraphEdge {
    id: string;
    source: string; // source node ID
    target: string; // target node ID
    type: 'CONTAINS' | 'REFERENCES' | 'SIMILAR' | 'EVIDENCE_FOR' | 'SEMANTIC_LATENT';
    weight?: number;
    metadata?: any;
}

export interface GraphNode {
    id: string;
    type: 'FINDING' | 'SECTION';
    label: string;
    val?: number; // size for visualization
    color?: string;
}

export interface GraphData {
    nodes: GraphNode[];
    links: GraphEdge[];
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
