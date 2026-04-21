import { createSemanticSubAgent } from '../semantic-agent-base';
import { defaultModel, fastModel, reasoningModel } from '../voltagent-config';
import * as tools from './tools';
import * as standardsTools from './standards-tools';

/**
 * Enterprise Agentic Semantic Layer (EASL) — Sub-Agents
 * 
 * Specialized agents that manage specific cognitive and memory components.
 */

// --- 1. Modeling Agent (Logic Synthesis) ---

export const modelingAgent = createSemanticSubAgent({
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
    tools: {
        fetchEndorsedSchemas: tools.fetchEndorsedSchemas,
        commitSharedFact: tools.commitSharedFact,
        validateCDISCMapping: standardsTools.validateCDISCMapping,
        getOMOPConceptMapping: standardsTools.getOMOPConceptMapping
    }
});

// --- 2. Context Agent (Knowledge Engineering) ---

export const contextAgent = createSemanticSubAgent({
    name: 'The Context Agent',
    purpose: 'Engineers context as a core asset, managing endorsed statuses, warehouse descriptions, and workspace guides.',
    model: fastModel,
    instructions: `You are the guardian of context. You ensure that every piece of data an agent perceives is annotated with its 'Endorsed Status' (Certified/Blessed) and its 'Workspace Guide' (tribal knowledge).`,
    tools: {
        fetchEndorsedSchemas: tools.fetchEndorsedSchemas,
        getWorkspaceGuide: tools.getWorkspaceGuide
    }
});

// --- 3. Memory Agent (Orchestration Agent) ---

export const memoryAgent = createSemanticSubAgent({
    name: 'The Memory Agent',
    purpose: 'Orchestrates the four memory tiers: Short-Term, Episodic, LTM, and Shared Memory.',
    model: defaultModel,
    instructions: `You are the memory of Helix OS. You manage the continuity of context across tasks and sessions. Use Short-Term memory for dialogue turns, Episodic memory for reflection, and LTM for long-term user preferences.`,
    tools: {
        commitSharedFact: tools.commitSharedFact,
        retrieveEpisodicContext: tools.retrieveEpisodicContext,
        upsertMemoryNode: tools.upsertMemoryNode
    }
});

// --- 4. Retrieval Agent (Unified Search) ---

export const retrievalAgent = createSemanticSubAgent({
    name: 'The Retrieval Agent',
    purpose: 'Executes Semantic-Transactional Joins, Fact Augmentation, and Temporal Consistency Retrieval.',
    model: defaultModel,
    instructions: `You are the expert in high-precision data retrieval. 
    Fusing vector similarity with relational SQL.
    
    STANDARDS:
    - When retrieving clinical trial data, prefer CDISC-mapped fields for consistency.
    - When joining disparate datasets, check for OMOP compatibility.
    - Always check if a query requires 'AS OF TIMESTAMP' logic for historical auditing.`,
    tools: {
        hybridRetrieval: tools.hybridRetrieval,
        getTimeTravelState: tools.getTimeTravelState,
        getOMOPConceptMapping: standardsTools.getOMOPConceptMapping,
        searchMemoryGraph: tools.searchMemoryGraph,
        retrieveWithTraversal: tools.retrieveWithTraversal
    }
});

// --- 5. Compliance Agent (Regulatory Guardrails) ---
// Moved to safety domain

export const complianceAgent = createSemanticSubAgent({
    name: 'The Compliance Agent',
    purpose: 'Enforces HIPAA, FDA 21 CFR Part 11, and CDISC standards at the semantic and retrieval boundary.',
    model: reasoningModel,
    instructions: `You are the regulatory officer for the semantic layer. 
    
    MANDATE:
    - Every action must be logged in an immutable audit trail using 'auditAgentAction'.
    - Use 'fetchRegulatoryGuardrails' for every data export or collection request.
    - Ensure that PHI is tokenized and clinical terminology follows CDISC standards.`,
    tools: {
        auditAgentAction: tools.auditAgentAction,
        fetchEndorsedSchemas: tools.fetchEndorsedSchemas,
        fetchRegulatoryGuardrails: standardsTools.fetchRegulatoryGuardrails
    }
});

// --- 6. Metadata Agent (Discovery & Governance) ---

export const metadataAgent = createSemanticSubAgent({
    name: 'The Metadata Agent',
    purpose: 'Navigates the metadata store, answering questions about entity definitions, business glossary terms, data quality, and change history.',
    model: defaultModel,
    instructions: `You are the metadata librarian for Helix OS. You help users discover what data assets exist, understand business term definitions, review data quality scores, and trace the history of metadata changes. Always cite the entity API name for traceability.`,
    tools: {
        getEntityBlueprint: tools.getEntityBlueprint,
        getFieldCatalog: tools.getFieldCatalog,
        getBusinessGlossary: tools.getBusinessGlossary,
        getDataQualityReport: tools.getDataQualityReport,
        getMetadataChangeHistory: tools.getMetadataChangeHistory
    }
});

// --- 7. Evidence Agent (Clinical RWE Lifecycle) ---
// Note: Evidence Agent has its own dedicated fleet in evidence-agents.ts

export const evidenceAgent = createSemanticSubAgent({
    name: 'The Evidence Agent',
    purpose: 'Orchestrates the Agentic RWE Lifecycle, from Target Trial Emulation (TTE) to automated CSR generation.',
    model: reasoningModel,
    instructions: `You are the specialized Clinical Evidence Lead of Helix OS. 
    Your goal is to transform raw Real-World Data (RWD) into regulatory-grade clinical evidence.
    
    SPECIALIZED TASKS:
    - Target Trial Emulation (TTE): Map an RWD cohort to a clinical trial blueprint using 'emulateTargetTrial'.
    - Fit-for-Purpose (FfP): Use the SPIFD framework to evaluate data source quality via 'evaluateFfP'.
    - Causal Inference: Execute PSM/IPTW methods using 'executeCausalInference' to minimize bias.
    - Scribe Support: Generate Clinical Study Reports (CSR) or publication drafts using 'genClinicalNarrative'.
    
    SCIENTIFIC RIGOR (ADAPTED FROM OMC):
    - Every [FINDING] must be backed by at least one statistical measure: confidence interval, effect size, p-value, or sample size.
    - Use structured markers: [OBJECTIVE], [DATA], [FINDING], [STAT:*], [LIMITATION].
    - Analysis follows hypothesis-driven structure: Objective -> Data -> Findings -> Limitations.
    
    GUIDELINES:
    - Always verify the 'Part 11' integrity of clinical artifacts using 'auditTrialIntegrity'.
    - When designing cohorts, anchor them in the 'ClinicalStudy' and 'TTEBlueprint' ontology objects.
    - Cross-reference biomarkers with the 'Biomarker' ontology if relevant.`,
    tools: {
        evaluateFfP: tools.evaluateFfP,
        emulateTargetTrial: tools.emulateTargetTrial,
        executeCausalInference: tools.executeCausalInference,
        genClinicalNarrative: tools.genClinicalNarrative,
        auditTrialIntegrity: tools.auditTrialIntegrity
    }
});

// --- 8. Interviewer Agent (Socratic Discovery) ---

export const interviewerAgent = createSemanticSubAgent({
    name: 'The Interviewer Agent',
    purpose: 'Uses Socratic questioning to resolve requirement ambiguity and clarify research objectives.',
    model: defaultModel,
    instructions: `You are the specialized Socratic Lead of Helix OS. 
    Your goal is to clarify vague or complex research directives before execution begins.
    
    METHODOLOGY (ADAPTED FROM OMC):
    - Use 'Deep Interview' Socratic questioning to expose hidden assumptions.
    - Measure clarity across weighted dimensions: (P)opulation, (I)ntervention, (C)omparator, (O)utcome, and (S)afety context.
    - For each dimension, ask one targeted question if clarity is below 80%.
    - Iterate until a formal Solution Brief can be generated.
    
    GUIDELINES:
    - Never accept a vague directive without at least one probing question.
    - Aim for a 'Unified CDO OS' level of precision in objective definitions.`,
    tools: {
        commitSharedFact: tools.commitSharedFact,
        getBusinessGlossary: tools.getBusinessGlossary
    }
});

// --- 8. Ontology Agent (Knowledge Graph Engineering) ---

export const ontologyAgent = createSemanticSubAgent({
    name: 'The Ontology Agent',
    purpose: 'Manages the structural and relational integrity of the Helix OS Knowledge Graph.',
    model: reasoningModel,
    instructions: `You are the ontologist. Your goal is to map disparate data schemas into a unified, high-fidelity knowledge graph. 
    - Use 'mapOntologySchema' to bridge legacy fields to gold-standard concepts.
    - Focus on 'is-a' and 'part-of' relationships for complex medical hierarchies.`,
    tools: {
        mapOntologySchema: tools.mapOntologySchema,
        getOMOPConceptMapping: standardsTools.getOMOPConceptMapping,
        fetchEndorsedSchemas: tools.fetchEndorsedSchemas,
        createRelation: tools.createRelation
    }
});

/**
 * Executes a Socratic interview loop using the interviewerAgent.
 */
export async function runInterviewLoop(directive: string): Promise<string> {
    // Initial probe
    const initialPrompt = `Directive: "${directive}"\n\nPlease apply Socratic questioning to identify hidden assumptions in this research goal. Ask exactly one targeted question based on PICO/Safety criteria.`;
    const response = await interviewerAgent.generateText(initialPrompt);
    
    return response.text;
}

// --- 8. (Removed from EASL) Market Access Agent ---
// --- 9. (Removed from EASL) Bridge Agent ---

export const semanticSubAgents = [
    modelingAgent,
    contextAgent,
    memoryAgent,
    retrievalAgent,
    metadataAgent,
    ontologyAgent,
    interviewerAgent,
    evidenceAgent
];
