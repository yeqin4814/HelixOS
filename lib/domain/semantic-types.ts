/**
 * Enterprise Agentic Semantic Layer (EASL) — Domain Types
 * 
 * Defines the core structures for cognitive context, multi-level memory,
 * and unified retrieval patterns in the Helix OS ecosystem.
 */

// --- 1. Context Engineering Tier ---

export type EndorsementStatus = 'Certified' | 'Blessed' | 'Experimental' | 'Deprecated';

export interface ContextNode {
    id: string;
    type: 'Collection' | 'Team' | 'Theme';
    name: string;
    description: string;
    status: EndorsementStatus;
    metadata: Record<string, any>;
}

export interface WorkspaceGuide {
    id: string;
    topic: string; // e.g. "HCP Segmentation"
    content: string; // Markdown/Natural Language instructions
    author: string;
    lastUpdated: Date;
}

export type OntologyStandard = 'HDO' | 'SNOMED' | 'ICD10' | 'CDISC' | 'MeSH' | 'IMO' | 'CUSTOM';

export interface SemanticModel {
    id: string;
    name: string;
    definition: string; // SQL or JSON logic
    ontologyStandard: OntologyStandard;
    ontologyPath?: string[]; // e.g. ["DOID:001", "DOID:005"] for HDO
    HDO_CURIE?: string; // e.g. "DOID:123"
    status?: 'Certified' | 'Blessed' | 'Experimental' | 'Draft' | 'Deprecated' | 'Verified' | 'Under Review';
    relationships?: Array<{
        target: string;
        type: 'ONE_TO_MANY' | 'MANY_TO_ONE' | 'MANY_TO_MANY';
    }>;
}

// --- 2. Agentic Memory Infrastructure ---

export type MemoryTier = 'ShortTerm' | 'Episodic' | 'LongTerm' | 'Shared';

export interface MemoryFragment {
    id: string;
    tier: MemoryTier;
    sessionId?: string;
    agentId: string;
    content: string;
    embedding?: number[]; // Vector representation
    score: number; // Relevance/decay score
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

// --- 3. Retrieval Patterns ---

export interface RetrievalResult {
    content: string;
    source: string; // e.g. 'SQL', 'Vector', 'Unified Brain'
    confidence: number;
    provenance: string; // Lineage to table/document
}

export interface TemporalQuery {
    query: string;
    asOf: Date;
}

// --- 4. Operational Guardrails ---

export interface OperationalAuditLog {
    id: string;
    requestorId: string; // Agent or User
    action: string;
    decisions: string[];
    timing: number; // ms
    auditTrail: string; // Immutable log hash/ID
    timestamp: Date;
}
// --- 5. Metadata Blueprint (Agentic Data Objects) ---

export interface EntityDefinition {
    id: string; // Internal UUID
    name: string; // Human-friendly Label (e.g., "Clinical Trial")
    apiName: string; // Machine-friendly Name (e.g., "Trial__c")
    description: string;
    sourceTable: string; // The underlying physical table in SQL
    primaryKey: string;
    status: EndorsementStatus;
    owner?: string; // Data steward / owner name
    domain?: string; // Business domain (e.g., "Clinical", "Commercial")
    qualityScore?: number; // 0–100 composite quality score
    tags?: string[]; // Classification tag IDs
    metadata: Record<string, any>; // JSON for extensibility
}

export interface FieldDefinition {
    id: string;
    entityId: string; // Reference to EntityDefinition
    name: string; // Human-friendly Label (e.g., "Enrollment Date")
    apiName: string; // Machine-friendly Name (e.g., "enroll_dt")
    dataType: 'STRING' | 'NUMBER' | 'DATE' | 'BOOLEAN' | 'JSON' | 'CURRENCY';
    isPii: boolean;
    nullable?: boolean;
    defaultValue?: string;
    validationRule?: string; // e.g., "NOT NULL AND LENGTH > 0"
    glossaryTermId?: string; // Link to BusinessGlossaryTerm
    semanticTag?: string; // e.g., "CDISC.SDTM.DM.RFSTDTC"
    description: string;
}

export interface EntityRelationship {
    id: string;
    sourceEntityId: string;
    targetEntityId: string;
    type: 'ONE_TO_MANY' | 'MANY_TO_ONE' | 'MANY_TO_MANY';
    joinKey: string; // e.g., "trial_id"
    description: string;
}

// --- 6. Metadata Store (Versioning, Glossary, Quality, Classification) ---

export interface MetadataVersion {
    id: string;
    targetId: string; // Entity or Field ID
    targetType: 'ENTITY' | 'FIELD' | 'RELATIONSHIP' | 'MODEL';
    changeType: 'CREATED' | 'UPDATED' | 'DEPRECATED' | 'DELETED';
    changedBy: string; // Agent or User ID
    changeSummary: string; // Human-readable diff summary
    previousValue?: string; // JSON snapshot of previous state
    newValue?: string; // JSON snapshot of new state
    timestamp: Date;
}

export type GlossaryDomain = 'Clinical' | 'Commercial' | 'Regulatory' | 'RWE' | 'Safety' | 'Manufacturing' | 'General';

export interface BusinessGlossaryTerm {
    id: string;
    term: string; // Canonical name (e.g., "Serious Adverse Event")
    abbreviation?: string; // e.g., "SAE"
    definition: string; // Formal business definition
    domain: GlossaryDomain;
    steward: string; // Accountable person or team
    synonyms?: string[]; // Alternate names
    relatedTerms?: string[]; // IDs of related glossary terms
    status: EndorsementStatus;
}

export type QualityDimension = 'COMPLETENESS' | 'FRESHNESS' | 'VALIDITY' | 'UNIQUENESS' | 'CONSISTENCY' | 'ACCURACY';

export interface DataQualityRule {
    id: string;
    entityId: string; // Target entity
    fieldId?: string; // Optional: target specific field
    dimension: QualityDimension;
    ruleName: string; // e.g., "Enrollment Date Not Null"
    ruleExpression: string; // SQL or pseudo-code
    threshold: number; // 0–100: minimum acceptable score
    currentScore?: number; // Latest measured score
    lastEvaluated?: Date;
    status: 'ACTIVE' | 'DISABLED' | 'FAILING';
}

export type TagCategory = 'SENSITIVITY' | 'DOMAIN' | 'REGULATORY' | 'LIFECYCLE' | 'CUSTOM';

export interface ClassificationTag {
    id: string;
    category: TagCategory;
    label: string; // e.g., "PHI", "HIPAA", "Oncology"
    color?: string; // Hex color for UI rendering
    description?: string;
    parentId?: string; // For hierarchical tags
}

// --- 7. Clinical & RWE Extensions (Target Trial Emulation) ---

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
    km_data?: Array<{ day: number, survival: number }>;
}

// --- 8. Stakeholder Scaling (Payer Value Synthesis) ---

export type PayerArchetype = 'Single-Payer' | 'Commercial' | 'Specialty-Pharmacy' | 'National';

export interface PayerDossier {
    id: string;
    blueprintId: string;
    archetype: PayerArchetype;
    valueProp: 'High' | 'Moderate' | 'Low';
    icer: number; // Simulated ICER ($/QALY)
    rebateForecast: string;
    narrative: string;
    evidenceConfidence: number;
}

// --- 9. Medical Affairs Scaling (HCP Behavior Hub) ---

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
