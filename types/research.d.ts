export type SearchStrategy = 'helix-weighted' | 'clinical-first' | 'impact-factor' | 'recent-only' | 'regulatory-first' | 'semantic-deep';
export type SupportedLanguage = 'en' | 'es' | 'fr' | 'de' | 'zh' | 'ja';
export declare const LANGUAGE_NAMES: Record<SupportedLanguage, string>;
export interface TranslationParams {
    sourceLanguage: SupportedLanguage;
    targetLanguage: SupportedLanguage;
    query: string;
}
export interface ResearchAnalytics {
    citations?: number;
    impactFactor?: number;
    methodology?: string;
    confidence?: number;
    confirmations?: number;
    superseded_by?: string;
    weights: {
        recency: number;
        authority: number;
        semantic_fit: number;
        clinical_impact: number;
    };
}
export interface FindingCard {
    id: string;
    type: 'publication' | 'clinical_trial' | 'patent' | 'grant' | 'dataset';
    title: string;
    authors?: string;
    source: string;
    year?: number;
    relevance: number;
    findings: string;
    entities: string[];
    url?: string;
    nctId?: string;
    status?: string;
    analytics?: ResearchAnalytics;
    vault?: 'personal' | 'foundry';
    createdAt?: Date;
}
export interface ResearchNotebook {
    id: string;
    name: string;
    description?: string;
    findings: FindingCard[];
    nativeNotes?: NativeResearchNote[];
    wikiSections?: WikiSection[];
    graphData?: GraphData;
    createdAt: Date;
}
export interface WikiSection {
    id: string;
    title: string;
    content: string;
    sourceIds: string[];
    agentId?: string;
    updatedAt: Date;
    sectionType?: 'SUMMARY' | 'PROFILE' | 'SOP' | 'INSIGHT';
    confidenceScore?: number;
    uncertaintyNotes?: string;
    metadata?: {
        confidence: number;
        lastUpdated: string;
        sourcesCount: number;
    };
    linkedSectionIds?: string[];
}
export interface GraphNode {
    id: string;
    type: 'FINDING' | 'SECTION';
    label: string;
    val?: number;
    color?: string;
}
export interface GraphEdge {
    id: string;
    source: string;
    target: string;
    type: 'CONTAINS' | 'REFERENCES' | 'SIMILAR' | 'EVIDENCE_FOR' | 'SEMANTIC_LATENT';
    weight?: number;
    metadata?: any;
}
export interface GraphData {
    nodes: GraphNode[];
    links: GraphEdge[];
}
export type NativeNoteSourceType = 'upload' | 'url' | 'manual';
export interface NativeResearchNote {
    id: string;
    notebookId: string;
    title: string;
    content: string;
    sourceType: NativeNoteSourceType;
    sourceLabel?: string;
    sourceUrl?: string;
    fileName?: string;
    mimeType?: string;
    nativeMetadata?: Record<string, unknown>;
    createdAt: Date;
    updatedAt: Date;
}
export interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}
export interface SynthesisInsight {
    id: string;
    title: string;
    insight: string;
    relevance?: number;
    evidenceIds?: string[];
}
export interface MeshTerm {
    id: string;
    preferredLabel: string;
    scopeNote?: string;
}
export interface SearchParams {
    searchTerms: string[];
    evidenceLevel: string;
    population: string;
    timeHorizon: string;
    studyDesign: string;
    meshTerms?: MeshTerm[];
    meshLogic?: 'AND' | 'OR';
}
export interface PubMedResult {
    pmid: string;
    title: string;
    authors: string[];
    journal: string;
    publicationYear: number;
    abstract: string;
    doi?: string;
    url: string;
    evidenceLevel: string;
}
export interface ClinicalTrialResult {
    nctId: string;
    title: string;
    status: string;
    phase: string;
    studyType: string;
    conditions: string[];
    interventions: string[];
    startDate: string;
    completionDate?: string;
    enrollmentCount: number;
    url: string;
    locations: string[];
}
export interface EvidenceSummary {
    gradeRating?: 'High' | 'Moderate' | 'Low' | 'Very Low';
    mainFindings: string[];
    numStudies: number;
    numParticipants?: number;
    riskOfBias?: 'Low' | 'Moderate' | 'High' | 'Unclear';
    conclusion: string;
    limitations?: string[];
}
export interface ExportMetadata {
    exportedAt: Date;
    exportFormat: 'markdown' | 'plaintext' | 'pdf';
    originalSource: 'pubmed' | 'clinical-trials' | 'cochrane';
}
export interface CochraneResult {
    cochID: string;
    title: string;
    authors: string[];
    publicationYear: number;
    doi?: string;
    abstract: string;
    studyType: string;
    outcomes: string[];
    url: string;
    evidenceSummary?: EvidenceSummary;
}
export interface DiscoverySearchResults {
    results: FindingCard[];
    pubmed: PubMedResult[];
    clinicalTrials: ClinicalTrialResult[];
    cochrane: CochraneResult[];
    totalResults: number;
    searchTime: number;
    failedSources?: string[];
}
export interface Notebook {
    id: string;
    name: string;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
    documentCount: number;
}
export interface ResearchIngestionSegment {
    id: string;
    notebookId: string;
    sourceId?: string;
    content: string;
    metadata: {
        title: string;
        authors?: string[];
        journal?: string;
        url?: string;
    };
    discoverySource?: "pubmed" | "clinical-trials" | "cochrane";
    discoveryId?: string;
    discoveryChecksum?: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface TrialFilters {
    phases?: ('Phase 1' | 'Phase 2' | 'Phase 3' | 'Phase 4' | 'Not Applicable')[];
    statuses?: ('Recruiting' | 'Completed' | 'Withdrawn' | 'Not yet recruiting')[];
    studyTypes?: ('Interventional' | 'Observational' | 'Expanded Access')[];
    ageGroup?: 'All' | 'Adult' | 'Child' | 'Older Adult';
    gender?: 'All' | 'Male' | 'Female' | 'Other';
    location?: string;
    sponsor?: string;
    dateRange?: {
        start: Date;
        end: Date;
    };
}
export interface SavedSearch {
    id: string;
    name: string;
    description?: string;
    source: 'pubmed' | 'clinical-trials' | 'cochrane';
    filters: Record<string, any>;
    resultCount?: number;
    createdAt: Date;
    updatedAt: Date;
}
export interface SynthesisSummary {
    id?: string;
    title: string;
    summary: string;
    focus?: 'Effectiveness' | 'Safety' | 'Implementation' | 'Cost' | 'Epidemiology' | 'General';
    keyThemes: string[];
    evidenceQuality: {
        overall: 'High' | 'Moderate' | 'Low' | 'Mixed';
        byTheme: Record<string, string>;
    };
    knowledgeGaps: string[];
    futureResearch: string[];
    recommendations: string[];
    sourceCounts: {
        pubmed: number;
        clinicalTrials: number;
        cochrane: number;
    };
    generatedAt: Date;
    updatedAt?: Date;
}
export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}
export interface AgentChatSession {
    id: string;
    notebookId: string;
    synthesis: SynthesisSummary;
    messages: ChatMessage[];
    createdAt: Date;
    updatedAt: Date;
}
//# sourceMappingURL=research.d.ts.map