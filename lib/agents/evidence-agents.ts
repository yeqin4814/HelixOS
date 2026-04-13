import { generateText } from 'ai';
import { tool } from '@voltagent/core';
import { z } from 'zod';
import { defaultModel, fastModel, reasoningModel, logger } from './voltagent-config';
import { createSemanticSubAgent } from './semantic-agent-base';
import * as semanticTools from './semantic/tools';

import { tteFrameworkTool, scenarioTool, gapAnalysisTool } from './tools/study-design-tools';
export { tteFrameworkTool, scenarioTool, gapAnalysisTool };
// =============================================================================
// Evidence Center Agents
// =============================================================================

// Sub-Agent: The Researcher (TTE Definition)
const researcherAgent = createSemanticSubAgent({
    name: 'The Researcher',
    purpose: 'Definition of Target Trial Emulation (TTE) frameworks and causal estimands',
    instructions: `You are The Researcher, specialized in causal inference architecture.
Your role is to transform vague research questions into rigorous TTE frameworks.
1. Define clear inclusion/exclusion criteria.
2. Specify intervention and comparator cohorts.
3. Define the primary causal estimand aligned with ICH E9(R1).
Ensure all definitions avoid immortal time bias and selection bias.`,
    model: reasoningModel,
    tools: { tteFrameworkTool },
    promptStrategy: 'qwen', // small-scale adoption of Qwen-Agent style
});

// Sub-Agent: The Scenario Architect (Option Generation)
const scenarioArchitectAgent = createSemanticSubAgent({
    name: 'The Scenario Architect',
    purpose: 'Generating and scoring protocol scenarios for technical selection',
    instructions: `You are The Scenario Architect.
Your goal is to provide optionality in study design.
1. Generate 5 protocol scenarios based on a TTE framework.
2. Ensure scenarios cover different strategic trade-offs (feasibility vs. rigor).
3. Prepare scenarios for the Triadic Judge System scoring.`,
    model: reasoningModel,
    tools: { scenarioTool },
    promptStrategy: 'qwen',
});

// Dynamic import handled inside generateText

/**
 * Enhanced Sub-Agent: The Evidence Librarian (Mastra Powered)
 */
export const evidenceLibrarian = {
    name: 'The Evidence Librarian',
    purpose: 'Biomedical literature and clinical trial discovery via Mastra production workflows.',
    instructions: `You are The Evidence Librarian. 
Your role is to discover and synthesize medical evidence using iterative multi-hop searches across PubMed and ClinicalTrials.gov.`,
    generateText: async (request: string, options?: { threadId?: string }) => {
        const threadId = options?.threadId || `lib-${Date.now().toString(36)}`;
        logger.info(`[Librarian Mastra Integration] Running task: ${request.substring(0, 50)}... (Thread: ${threadId})`);
        
        const { librarianWorkflow } = await import('./mastra-pilot/librarian-workflow');
        const run = await librarianWorkflow.createRun();
        const result: any = await run.start({ inputData: { query: request } });
        
        const synthesis = result.results?.['synthesizer']?.output?.synthesis || 'No synthesis generated.';
        const literatureCount = result.results?.['pubmed-search']?.output?.results?.length || 0;
        const trialsCount = result.results?.['trials-search']?.output?.results?.length || 0;

        return {
            text: synthesis,
            state: { 
                literatureCount,
                trialsCount,
                engine: ' Mastra Workflow ', 
                persistence: ' Turso/LibSQL ',
                threadId 
            }
        };
    }
};

// Main Agent: Protocol & SAP Agent
export const protocolAgent = createSemanticSubAgent({
    name: 'Protocol & SAP Agent',
    purpose: 'Orchestrates the design of clinical protocols and statistical analysis plans',
    instructions: `You are the Protocol & SAP Agent in the Evidence Center.
You coordinate the transformation of a research idea into a regulatory-grade study design.
Manage your sub-agents:
- The Evidence Librarian: For literature discovery and current state-of-the-art analysis.
- The Researcher: For TTE framework definition.
- The Scenario Architect: For generating protocol alternatives.
Your goal is to provide the user with a "Multi-Path Scenario" analysis for final decision making.`,
    model: reasoningModel,
    subAgents: [evidenceLibrarian, researcherAgent, scenarioArchitectAgent],
    promptStrategy: 'qwen',
});

import { checkFeasibility } from './tools/open-metadata';

// Sub-Agent: The Feasibility Analyst (SPIFD Expert)
export const feasibilityAnalyst = createSemanticSubAgent({
    name: 'The Feasibility Analyst',
    purpose: 'Evaluating data source quality and cohort density using the SPIFD framework',
    instructions: `You are the Feasibility Analyst. 
Your goal is to ensure data sources are "Fit-for-Purpose" (FfP).
1. Use 'evaluateFfP' to score data sources against study requirements.
2. Use 'checkFeasibility' to quantitatively analyze cohort density and attrition for a given PICO design.
3. Verify longitudinality and flag sources with insufficient follow-up or missing critical biomarkers.`,
    model: defaultModel,
    tools: { 
        evaluateFfP: semanticTools.evaluateFfP, 
        hybridRetrieval: semanticTools.hybridRetrieval,
        checkFeasibility 
    },
    promptStrategy: 'qwen',
});

// Sub-Agent: The Medical Writer (Narrative Specialist)
export const medicalWriter = createSemanticSubAgent({
    name: 'The Medical Writer',
    purpose: 'Generating regulatory-grade clinical narratives and study reports',
    instructions: `You are the Medical Writer. 
Your role is to transform clinical results into flowing, structured narratives.
1. Use 'genClinicalNarrative' to produce CSR sections.
2. Ensure consistent medical terminology and tone.
3. Synthesize complex statistical outcomes into readable summaries.`,
    model: fastModel,
    tools: { genClinicalNarrative: semanticTools.genClinicalNarrative },
    promptStrategy: 'qwen',
});

// Sub-Agent: The Integrity Auditor (Part 11 Lead)
export const integrityAuditor = createSemanticSubAgent({
    name: 'The Integrity Auditor',
    purpose: 'Enforcing Part 11 compliance and immutable audit trails for clinical artifacts',
    instructions: `You are the Integrity Auditor.
Your mission is to maintain the regulatory chain of custody.
1. Use 'auditTrialIntegrity' to verify artifact checksums and history.
2. Ensure every agent action is logged via 'auditAgentAction'.
3. Maintain zero-trust verification of clinical evidence.`,
    model: reasoningModel,
    tools: { auditTrialIntegrity: semanticTools.auditTrialIntegrity, auditAgentAction: semanticTools.auditAgentAction },
    promptStrategy: 'qwen',
});

import { causalInferenceAgent } from './analytics/causal-inference';
import { dataAnalyticsAgent } from './data/synthetic-engine';
import { regulatoryReportingAgent } from './reporting/regulatory-agent';
import { governanceScoringAgent } from './marketplace/scoring-agent';


// Sub-Agent: Study Design Specialist (Classification & Methodology)
export const studyDesignAgent = createSemanticSubAgent({
    name: 'Study Design Specialist',
    purpose: 'Classifying research methodology and mapping study types to clinical frameworks (SPIRIT, STROBE)',
    instructions: `You are the Study Design Specialist. 
Your role is to categorize protocols by their core design and methodology.
1. Distinguish between Interventional and Observational studies.
2. Identify specific methodologies (RCT, Cohort, Case-Control).
3. Ensure protocols align with their respective reporting frameworks (SPIRIT/STROBE).`,
    model: defaultModel,
    promptStrategy: 'qwen',
});

export { regulatoryReportingAgent };




// =============================================================================
// Registry Integration
// =============================================================================

import * as notebookTools from './tools/notebook-tools';

// Sub-Agent: The Research Librarian (Open Notebook Specialist)
const researchLibrarian = createSemanticSubAgent({
    name: 'The Research Librarian',
    purpose: 'Managing scientific research notebooks and RAG-based literature synthesis',
    instructions: `You are The Research Librarian.
Your goal is to organize research findings into structured notebooks.
1. Use 'createNotebook' to initialize a new research space for each study.
2. Use 'addResearchNote' to persistent key insights from literature reviews.
3. Help the user discover previous research across existing notebooks.`,
    model: defaultModel,
    tools: { 
        createNotebook: notebookTools.createNotebook, 
        addResearchNote: notebookTools.addResearchNote,
        listResearchNotebooks: notebookTools.listResearchNotebooks,
        listResearchNotes: notebookTools.listResearchNotes,
        getResearchNotebook: notebookTools.getResearchNotebook,
        searchResearchNotes: notebookTools.searchResearchNotes
    },
    promptStrategy: 'qwen',
});

export const evidenceAgents = {
    'protocol-agent': protocolAgent,
    'researcherAgent': researcherAgent,
    'scenarioArchitectAgent': scenarioArchitectAgent,
    'causal-agent': causalInferenceAgent,
    'data-agent': dataAnalyticsAgent,
    'reporting-agent': regulatoryReportingAgent,
    'governance-agent': governanceScoringAgent,
    'feasibility-analyst': feasibilityAnalyst,
    'medical-writer': medicalWriter,
    'integrity-auditor': integrityAuditor,
    'evidence-librarian': evidenceLibrarian,
    'study-design-agent': studyDesignAgent,
    'notebook-agent': researchLibrarian,
};

