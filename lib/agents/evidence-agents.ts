import { generateText } from 'ai';
import { tool } from '@voltagent/core';
import { z } from 'zod';
import { defaultModel, fastModel, reasoningModel, logger } from './voltagent-config';
import { createSemanticSubAgent } from './semantic-agent-base';
import * as semanticTools from './semantic/tools';

// =============================================================================
// Study Design Tools
// =============================================================================

export const TTEFrameworkSchema = z.object({
    studyName: z.string(),
    population: z.string(),
    intervention: z.string(),
    comparator: z.string(),
    outcome: z.string(),
    eligibilityCriteria: z.array(z.string()),
    causalEstimand: z.string(),
});


export const tteFrameworkTool = {
    description: 'Generates a regulatory-grade Target Trial Emulation (TTE) framework for a given study concept',
    parameters: z.object({
        concept: z.string().describe('The initial study concept or research question'),
    }),
    execute: async (args: { concept: string }) => {
        logger.info(`Generating TTE framework for: ${args.concept}`);
        
        const prompt = `
            You are a Clinical Epidemiologist specialized in Target Trial Emulation (TTE).
            Generate a rigorous TTE framework for the following concept: "${args.concept}"
            
            Return a JSON object exactly matching this schema:
            {
                "studyName": "Short descriptive name",
                "population": "Target population description",
                "intervention": "The intervention exposure",
                "comparator": "The comparator exposure",
                "outcome": "The primary endpoint/outcome",
                "eligibilityCriteria": ["Criterion 1", "Criterion 2", ...],
                "causalEstimand": "Causal estimand definition (e.g. ATE, ATT)"
            }
        `;

        try {
            const { text } = await generateText({
                model: reasoningModel,
                prompt,
                // Ensure output is JSON
                stopSequences: ["```"],
            });
            
            // Basic JSON extraction if LLM wraps in markdown
            const jsonText = text.includes("```json") 
                ? text.split("```json")[1].split("```")[0].trim()
                : text.includes("```")
                    ? text.split("```")[1].split("```")[0].trim()
                    : text.trim();
            
            return JSON.parse(jsonText);
        } catch (error) {
            logger.error(`TTE Generation failed: ${error}`);
            // Graceful fallback to a structured but generic response
            return {
                studyName: `Emulated Trial: ${args.concept.slice(0, 30)}...`,
                population: "General patient population matching concept",
                intervention: "Proposed intervention",
                comparator: "Standard of Care",
                outcome: "Primary clinical outcome",
                eligibilityCriteria: ["Age ≥ 18", "Diagnosis of target condition"],
                causalEstimand: "Average Treatment Effect (ATE)",
            };
        }
    },
};

export const gapAnalysisTool = tool({
    name: 'identify_evidence_gaps',
    description: 'Identifies clinical and data gaps in a study population',
    parameters: z.object({
        studyObjective: z.string(),
        targetPopulation: z.string(),
    }),
    execute: async (params: any) => {
        const { studyObjective, targetPopulation } = params;
        logger.info(`Analyzing gaps for: ${studyObjective}`);
        const { text: result } = await generateText({
            model: reasoningModel,
            prompt: `Analyze evidence gaps for a study with objective: "${studyObjective}" in population: "${targetPopulation}".
            Identify 3 specific gaps (e.g. missing biomarkers, regional representation, comorbidity data).
            Return as a JSON array of objects with fields: title, severity (High|Med|Low), domain, impact.`
        });

        let gaps = [];
        try {
            const cleanResult = result.trim().replace(/^```json\n|```$/g, '');
            gaps = JSON.parse(cleanResult);
        } catch (e) {
            console.error("Gap analysis failed to parse JSON", e);
        }

        return { gaps };
    },
});



export const scenarioTool = {
    description: 'Generates 5 distinct protocol scenarios for the Multi-Path Scenario selection',
    parameters: TTEFrameworkSchema,
    execute: async (args: z.infer<typeof TTEFrameworkSchema>) => {
        logger.info(`Generating protocol scenario options for: ${args.studyName}`);
        
        const prompt = `
            Based on this TTE Framework:
            ${JSON.stringify(args, null, 2)}
            
            Generate 5 distinct protocol scenarios that explore different trade-offs (e.g. strict vs. broad inclusion, different follow-up windows, biomarker-stratified).
            
            Return a JSON array of objects:
            [
                { "id": "v1", "name": "...", "description": "...", "highlight": "..." },
                ...
            ]
        `;

        try {
            const { text } = await generateText({
                model: reasoningModel,
                prompt,
            });
            
            const jsonText = text.includes("```json") 
                ? text.split("```json")[1].split("```")[0].trim()
                : text.includes("```")
                    ? text.split("```")[1].split("```")[0].trim()
                    : text.trim();
            
            return JSON.parse(jsonText);
        } catch (error) {
            logger.error(`Scenario Generation failed: ${error}`);
            return [
                { id: "v1", name: "Strict Protocol", description: "Narrow inclusion to maximize internal validity.", highlight: "Highest Bias Protection" },
                { id: "v2", name: "Pragmatic Protocol", description: "Broad inclusion to maximize external validity.", highlight: "Maximum Feasibility" },
                { id: "v3", name: "Biomarker Focus", description: "Stratified by key indicators.", highlight: "Best Regulatory Fit" },
                { id: "v4", name: "Extended Follow-up", description: "Longer duration for safety surveillance.", highlight: "Long-term Durability" },
                { id: "v5", name: "Electronic Endpoint", description: "Uses proxy endpoints from EHR.", highlight: "Efficient Data Flow" },
            ];
        }
    },
};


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
 * Enhanced Sub-Agent: The Evidence Librarian (LangGraph.js Powered)
 */
export const evidenceLibrarian = {
    name: 'The Evidence Librarian',
    purpose: 'Biomedical literature and clinical trial discovery via LangGraph.js stateful reasoning.',
    instructions: `You are The Evidence Librarian. 
Your role is to discover and synthesize medical evidence using iterative multi-hop searches across PubMed and ClinicalTrials.gov.`,
    generateText: async (request: string, options?: { threadId?: string }) => {
        const threadId = options?.threadId || `lib-${Date.now().toString(36)}`;
        logger.info(`[Librarian Graph Integration] Running task: ${request.substring(0, 50)}... (Thread: ${threadId})`);
        
        const { runLibrarianGraph } = await import('./discovery/librarian-graph');
        const result = await runLibrarianGraph(request, threadId);
        
        return {
            text: result.text,
            state: { 
                ...result.state, 
                engine: ' LangGraph.js ', 
                persistence: ' MemorySaver ',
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

// =============================================================================
// Registry Integration
// =============================================================================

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
};
