/**
 * Enterprise Agentic Semantic Layer (EASL) — Domain Types
 *
 * Defines the core structures for cognitive context, multi-level memory,
 * and unified retrieval patterns in the Helix OS ecosystem.
 */
export type EndorsementStatus = 'Certified' | 'Blessed' | 'Experimental' | 'Deprecated';
export interface ContextNode {
    id: string;
    type: 'Notebook' | 'Team' | 'Theme';
    name: string;
    description: string;
    status: EndorsementStatus;
    metadata: Record<string, any>;
}
export interface WorkspaceGuide {
    id: string;
    topic: string;
    content: string;
    author: string;
    lastUpdated: Date;
}
export type OntologyStandard = 'HDO' | 'SNOMED' | 'ICD10' | 'CDISC' | 'MeSH' | 'IMO' | 'CUSTOM';
export interface SemanticModel {
    id: string;
    name: string;
    definition: string;
    ontologyStandard: OntologyStandard;
    ontologyPath?: string[];
    HDO_CURIE?: string;
    status?: 'Certified' | 'Blessed' | 'Experimental' | 'Draft' | 'Deprecated' | 'Verified' | 'Under Review';
    relationships?: Array<{
        target: string;
        type: 'ONE_TO_MANY' | 'MANY_TO_ONE' | 'MANY_TO_MANY';
    }>;
}
export type MemoryTier = 'ShortTerm' | 'Episodic' | 'LongTerm' | 'Shared';
export interface MemoryFragment {
    id: string;
    tier: MemoryTier;
    sessionId?: string;
    agentId: string;
    content: string;
    embedding?: number[];
    score: number;
    factCheckStatus: 'Verified' | 'Unverified' | 'Hallucination';
    timestamp: Date;
}
export interface AgentCommitment {
    id: string;
    sourceAgentId: string;
    targetAgentId: string;
    commitment: string;
    status: 'Pending' | 'Fulfilled' | 'Failed';
    dueDate?: Date;
}
export interface RetrievalResult {
    content: string;
    source: string;
    confidence: number;
    provenance: string;
}
export interface TemporalQuery {
    query: string;
    asOf: Date;
}
export interface OperationalAuditLog {
    id: string;
    requestorId: string;
    action: string;
    decisions: string[];
    timing: number;
    auditTrail: string;
    timestamp: Date;
}
export interface EntityDefinition {
    id: string;
    name: string;
    apiName: string;
    description: string;
    sourceTable: string;
    primaryKey: string;
    status: EndorsementStatus;
    owner?: string;
    domain?: string;
    qualityScore?: number;
    tags?: string[];
    metadata: Record<string, any>;
}
export interface FieldDefinition {
    id: string;
    entityId: string;
    name: string;
    apiName: string;
    dataType: 'STRING' | 'NUMBER' | 'DATE' | 'BOOLEAN' | 'JSON' | 'CURRENCY';
    isPii: boolean;
    nullable?: boolean;
    defaultValue?: string;
    validationRule?: string;
    glossaryTermId?: string;
    semanticTag?: string;
    description: string;
}
export interface EntityRelationship {
    id: string;
    sourceEntityId: string;
    targetEntityId: string;
    type: 'ONE_TO_MANY' | 'MANY_TO_ONE' | 'MANY_TO_MANY';
    joinKey: string;
    description: string;
}
export interface MetadataVersion {
    id: string;
    targetId: string;
    targetType: 'ENTITY' | 'FIELD' | 'RELATIONSHIP' | 'MODEL';
    changeType: 'CREATED' | 'UPDATED' | 'DEPRECATED' | 'DELETED';
    changedBy: string;
    changeSummary: string;
    previousValue?: string;
    newValue?: string;
    timestamp: Date;
}
export type GlossaryDomain = 'Clinical' | 'Commercial' | 'Regulatory' | 'RWE' | 'Safety' | 'Manufacturing' | 'General';
export interface BusinessGlossaryTerm {
    id: string;
    term: string;
    abbreviation?: string;
    definition: string;
    domain: GlossaryDomain;
    steward: string;
    synonyms?: string[];
    relatedTerms?: string[];
    status: EndorsementStatus;
}
export type QualityDimension = 'COMPLETENESS' | 'FRESHNESS' | 'VALIDITY' | 'UNIQUENESS' | 'CONSISTENCY' | 'ACCURACY';
export interface DataQualityRule {
    id: string;
    entityId: string;
    fieldId?: string;
    dimension: QualityDimension;
    ruleName: string;
    ruleExpression: string;
    threshold: number;
    currentScore?: number;
    lastEvaluated?: Date;
    status: 'ACTIVE' | 'DISABLED' | 'FAILING';
}
export type TagCategory = 'SENSITIVITY' | 'DOMAIN' | 'REGULATORY' | 'LIFECYCLE' | 'CUSTOM';
export interface ClassificationTag {
    id: string;
    category: TagCategory;
    label: string;
    color?: string;
    description?: string;
    parentId?: string;
}
export interface TTEBlueprint {
    id: string;
    name: string;
    description: string;
    inclusionCriteria: string[];
    exclusionCriteria: string[];
    indexDateColumn: string;
    targetOutcomeColumn: string;
    followUpDays: number;
}
export interface TTEAnalysisResult {
    status: 'Complete' | 'Failed';
    blueprintId: string;
    n_initial: number;
    n_excluded: number;
    n_final: number;
    attritionForecast: string;
    km_data?: Array<{
        day: number;
        survival: number;
    }>;
}
export type PayerArchetype = 'Single-Payer' | 'Commercial' | 'Specialty-Pharmacy' | 'National';
export interface PayerDossier {
    id: string;
    blueprintId: string;
    archetype: PayerArchetype;
    valueProp: 'High' | 'Moderate' | 'Low';
    icer: number;
    rebateForecast: string;
    narrative: string;
    evidenceConfidence: number;
}
export interface HCPProfile {
    id: string;
    name: string;
    specialty: string;
    region: string;
    adoptionTier: string;
}
export interface HCPInteraction {
    id: string;
    hcpId: string;
    date: string;
    type: string;
    sentiment: number;
}
export interface HCPCluster {
    clusterName: string;
    hcpCount: number;
    averageSentiment: number;
    topInteractions: string[];
}
//# sourceMappingURL=semantic-types.d.ts.map