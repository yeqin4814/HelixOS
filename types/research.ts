export type SearchStrategy = 'helix-weighted' | 'clinical-first' | 'impact-factor' | 'recent-only' | 'regulatory-first' | 'semantic-deep'

export type SupportedLanguage = 'en' | 'es' | 'fr' | 'de' | 'zh' | 'ja'

export const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  zh: '中文',
  ja: '日本語',
}

export interface TranslationParams {
  sourceLanguage: SupportedLanguage
  targetLanguage: SupportedLanguage
  query: string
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
  vault?: 'personal' | 'foundry'
  createdAt?: Date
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

export interface WikiSection {
  id: string
  title: string
  content: string
  sourceIds: string[]
  agentId?: string
  updatedAt: Date
  sectionType?: 'SUMMARY' | 'PROFILE' | 'SOP' | 'INSIGHT'
  confidenceScore?: number
  uncertaintyNotes?: string
  reasoning?: string
  metadata?: {
    confidence: number
    lastUpdated: string
    sourcesCount: number
  }
  linkedSectionIds?: string[]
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

export interface MeshTerm {
  id: string              // e.g., "D000001"
  preferredLabel: string  // e.g., "Calcimycin"
  scopeNote?: string      // Definition/description
}

export interface SearchParams {
  searchTerms: string[]
  evidenceLevel: string // "RCT" | "meta-analysis" | "observational" | "any"
  population: string    // "adults" | "children" | "elderly" | "any"
  timeHorizon: string   // "last 5 years" | "last 1 year" | "any"
  studyDesign: string   // "randomized controlled trial" | "observational" | "any"
  meshTerms?: MeshTerm[] // NEW: MeSH filters
  meshLogic?: 'AND' | 'OR' // NEW: How to combine MeSH terms (default: AND)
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

export interface ClinicalTrialResult {
  nctId: string
  title: string
  status: string // "Recruiting" | "Completed" | "Not yet recruiting" | etc.
  phase: string // "Phase 1" | "Phase 2" | "Phase 3" | "Phase 4" | "Not Applicable"
  studyType: string // "Interventional" | "Observational" | "Expanded Access"
  conditions: string[]
  interventions: string[]
  startDate: string // YYYY-MM-DD
  completionDate?: string // YYYY-MM-DD or null
  enrollmentCount: number
  url: string
  locations: string[]
}

export interface EvidenceSummary {
  gradeRating?: 'High' | 'Moderate' | 'Low' | 'Very Low'
  mainFindings: string[]
  numStudies: number
  numParticipants?: number
  riskOfBias?: 'Low' | 'Moderate' | 'High' | 'Unclear'
  conclusion: string
  limitations?: string[]
}

export interface ExportMetadata {
  exportedAt: Date
  exportFormat: 'markdown' | 'plaintext' | 'pdf'
  originalSource: 'pubmed' | 'clinical-trials' | 'cochrane'
}

export interface CochraneResult {
  cochID: string
  title: string
  authors: string[]
  publicationYear: number
  doi?: string
  abstract: string
  studyType: string // "Systematic Review" | "Rapid Review" | "Protocol" | "Plain Language Summary"
  outcomes: string[]
  url: string
  evidenceSummary?: EvidenceSummary
}

export interface DiscoverySearchResults {
  results: FindingCard[]
  pubmed: PubMedResult[]
  clinicalTrials: ClinicalTrialResult[]
  cochrane: CochraneResult[]
  totalResults: number
  searchTime: number // milliseconds
  failedSources?: string[] // List of sources that failed (e.g., ['pubmed', 'clinical-trials'])
}

export interface Notebook {
  id: string
  name: string
  description?: string
  createdAt: Date
  updatedAt: Date
  documentCount: number
}

export interface ResearchIngestionSegment {
  id: string
  notebookId: string
  sourceId?: string
  content: string
  metadata: {
    title: string
    authors?: string[]
    journal?: string
    url?: string
  }
  discoverySource?: "pubmed" | "clinical-trials" | "cochrane"
  discoveryId?: string
  discoveryChecksum?: string
  createdAt: Date
  updatedAt: Date
}

export interface TrialFilters {
  phases?: ('Phase 1' | 'Phase 2' | 'Phase 3' | 'Phase 4' | 'Not Applicable')[]
  statuses?: ('Recruiting' | 'Completed' | 'Withdrawn' | 'Not yet recruiting')[]
  studyTypes?: ('Interventional' | 'Observational' | 'Expanded Access')[]
  ageGroup?: 'All' | 'Adult' | 'Child' | 'Older Adult'
  gender?: 'All' | 'Male' | 'Female' | 'Other'
  location?: string
  sponsor?: string
  dateRange?: {
    start: Date
    end: Date
  }
}

export interface SavedSearch {
  id: string
  name: string
  description?: string
  source: 'pubmed' | 'clinical-trials' | 'cochrane'
  filters: Record<string, any>
  resultCount?: number
  createdAt: Date
  updatedAt: Date
}

export interface SynthesisSummary {
  id?: string
  title: string
  summary: string // Main summary statement (1-2 sentences)
  focus?: 'Effectiveness' | 'Safety' | 'Implementation' | 'Cost' | 'Epidemiology' | 'General'
  keyThemes: string[] // 3-5 main themes
  evidenceQuality: {
    overall: 'High' | 'Moderate' | 'Low' | 'Mixed'
    byTheme: Record<string, string>
  }
  knowledgeGaps: string[] // Identified gaps
  futureResearch: string[] // Recommendations for future research
  recommendations: string[] // Practical recommendations
  sourceCounts: {
    pubmed: number
    clinicalTrials: number
    cochrane: number
  }
  generatedAt: Date
  updatedAt?: Date
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export interface AgentChatSession {
  id: string
  notebookId: string
  synthesis: SynthesisSummary
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
}
