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
    type: 'Notebook' | 'Team' | 'Theme';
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
    content: string; // The actual memory content
    timestamp: Date;
    source: string; // e.g., "SearchAPI", "UserInput", "SystemGenerated"
    relatedNodes?: string[]; // IDs of related ContextNodes
    relevanceScore?: number; // 0-1 confidence in relevance
}

// --- 3. Audit & Compliance ---

export interface OperationalAuditLog {
    id: string;
    action: string;
    actor: string;
    resourceId: string;
    resourceType: string;
    timestamp: Date;
    changes?: Record<string, any>;
    status: 'Success' | 'Failure' | 'Pending';
    errorMessage?: string;
}

// --- 4. Diagnostic & Observability ---

export interface DiagnosticTrace {
    id: string;
    agentId: string;
    decision: string;
    reasoning: string;
    confidence: number;
    timestamp: Date;
}

// --- 5. Clinical & RWE Extensions (Target Trial Emulation) ---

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
    km_data?: Array<{ day: number; survival: number }>;
}

// --- 6. Stakeholder Scaling (Payer Value Synthesis) ---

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
