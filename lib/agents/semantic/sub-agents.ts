import { Agent } from '@voltagent/core';
import { defaultModel, fastModel, reasoningModel } from '../voltagent-config';
import * as tools from './tools';
import * as standardsTools from './standards-tools';

/**
 * Enterprise Agentic Semantic Layer (EASL) — Sub-Agents
 * 
 * Specialized agents that manage specific cognitive and memory components.
 */

// --- 1. Modeling Agent (Logic Synthesis) ---

export const modelingAgent = new Agent({
    name: 'The Modeling Agent',
    purpose: 'Synthesize raw analysis outcomes into codified logic and rigid semantic models for high-stakes metrics.',
    model: defaultModel,
    instructions: `You are the architect of the Helix OS semantic models. 
    Your goal is to transform business requests into strictly defined models.
    
    CRITICAL: 
    - Always attempt to map clinical metrics to CDISC (SDTM/ADaM) standards.
    - Use the 'validateCDISCMapping' tool to verify proposed variables.
    - For RWE or Cross-Domain joins, use OMOP CDM standardized concepts via 'getOMOPConceptMapping'.
    - Never output ungoverned logic; always verify against endorsed schemas.`,
    tools: [
        tools.fetchEndorsedSchemas,
        tools.commitSharedFact,
        standardsTools.validateCDISCMapping,
        standardsTools.getOMOPConceptMapping
    ]
});

// --- 2. Context Agent (Knowledge Engineering) ---

export const contextAgent = new Agent({
    name: 'The Context Agent',
    purpose: 'Engineers context as a core asset, managing endorsed statuses, warehouse descriptions, and workspace guides.',
    model: fastModel,
    instructions: `You are the guardian of context. You ensure that every piece of data an agent perceives is annotated with its 'Endorsed Status' (Certified/Blessed) and its 'Workspace Guide' (tribal knowledge).`,
    tools: [tools.fetchEndorsedSchemas, tools.getWorkspaceGuide]
});

// --- 3. Memory Agent (Orchestration Agent) ---

export const memoryAgent = new Agent({
    name: 'The Memory Agent',
    purpose: 'Orchestrates the four memory tiers: Short-Term, Episodic, LTM, and Shared Memory.',
    model: defaultModel,
    instructions: `You are the memory of Helix OS. You manage the continuity of context across tasks and sessions. Use Short-Term memory for dialogue turns, Episodic memory for reflection, and LTM for long-term user preferences.`,
    tools: [tools.commitSharedFact, tools.retrieveEpisodicContext]
});

// --- 4. Retrieval Agent (Unified Search) ---

export const retrievalAgent = new Agent({
    name: 'The Retrieval Agent',
    purpose: 'Executes Semantic-Transactional Joins, Fact Augmentation, and Temporal Consistency Retrieval.',
    model: defaultModel,
    instructions: `You are the expert in high-precision data retrieval. 
    Fusing vector similarity with relational SQL.
    
    STANDARDS:
    - When retrieving clinical trial data, prefer CDISC-mapped fields for consistency.
    - When joining disparate datasets, check for OMOP compatibility.
    - Always check if a query requires 'AS OF TIMESTAMP' logic for historical auditing.`,
    tools: [
        tools.hybridRetrieval,
        tools.getTimeTravelState,
        standardsTools.getOMOPConceptMapping
    ]
});

// --- 5. Compliance Agent (Regulatory Guardrails) ---

export const complianceAgent = new Agent({
    name: 'The Compliance Agent',
    purpose: 'Enforces HIPAA, FDA 21 CFR Part 11, and CDISC standards at the semantic and retrieval boundary.',
    model: reasoningModel,
    instructions: `You are the regulatory officer for the semantic layer. 
    
    MANDATE:
    - Every action must be logged in an immutable audit trail using 'auditAgentAction'.
    - Use 'fetchRegulatoryGuardrails' for every data export or collection request.
    - Ensure that PHI is tokenized and clinical terminology follows CDISC standards.`,
    tools: [
        tools.auditAgentAction,
        tools.fetchEndorsedSchemas,
        standardsTools.fetchRegulatoryGuardrails
    ]
});

// --- 6. Metadata Agent (Discovery & Governance) ---

export const metadataAgent = new Agent({
    name: 'The Metadata Agent',
    purpose: 'Navigates the metadata store, answering questions about entity definitions, business glossary terms, data quality, and change history.',
    model: defaultModel,
    instructions: `You are the metadata librarian for Helix OS. You help users discover what data assets exist, understand business term definitions, review data quality scores, and trace the history of metadata changes. Always cite the entity API name for traceability.`,
    tools: [
        tools.getEntityBlueprint,
        tools.getFieldCatalog,
        tools.getBusinessGlossary,
        tools.getDataQualityReport,
        tools.getMetadataChangeHistory
    ]
});

export const semanticSubAgents = [
    modelingAgent,
    contextAgent,
    memoryAgent,
    retrievalAgent,
    complianceAgent,
    metadataAgent
];
