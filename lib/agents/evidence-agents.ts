import { tool } from 'ai';
import { z } from 'zod';
import { defaultModel, fastModel, reasoningModel, logger } from './voltagent-config';
import { createSemanticSubAgent } from './semantic-agent-base';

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
        return {
            studyName: "Emulated Trial: GLP-1 vs SGLT2 in T2D",
            eligibilityCriteria: [
                "Age ≥ 18 years",
                "Confirmed T2D Diagnosis",
                "6+ mo continuous enrollment"
            ],
            causalEstimand: "Average Treatment Effect (ATE) on 3-point MACE",
            intervention: "GLP-1 Receptor Agonists",
            comparator: "SGLT2 Inhibitors",
            outcome: "Time to first 3-point MACE event",
        };
    },
};

export const scenarioTool = {
    description: 'Generates 5 distinct protocol scenarios for the Multi-Path Scenario selection',
    parameters: TTEFrameworkSchema,
    execute: async (args: z.infer<typeof TTEFrameworkSchema>) => {
        logger.info(`Generating protocol scenario options for: ${args.studyName}`);
        return [
            { id: "v1", name: "Stringent Inclusion", description: "Narrow population focus to minimize confounding.", highlight: "Highest Bias Protection" },
            { id: "v2", name: "Relaxed Criteria", description: "Broad population to maximize real-world feasibility.", highlight: "Maximum Feasibility" },
            { id: "v3", name: "Adaptive Biomarker", description: "Sub-group stratification based on genetic markers.", highlight: "Best Regulatory Fit" },
            { id: "v4", name: "Longitudinal Focus", description: "Extended follow-up with conservative censoring.", highlight: "Long-term Durability" },
            { id: "v5", name: "Real-World Integration", description: "Leverages EHR-native proxies for secondary endpoints.", highlight: "Efficient Data Flow" },
        ];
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

// Main Agent: Protocol & SAP Agent
export const protocolAgent = createSemanticSubAgent({
    name: 'Protocol & SAP Agent',
    purpose: 'Orchestrates the design of clinical protocols and statistical analysis plans',
    instructions: `You are the Protocol & SAP Agent in the Evidence Center.
You coordinate the transformation of a research idea into a regulatory-grade study design.
Manage your sub-agents:
- The Researcher: For TTE framework definition.
- The Scenario Architect: For generating protocol alternatives.
Your goal is to provide the user with a "Multi-Path Scenario" analysis for final decision making.`,
    model: reasoningModel,
    subAgents: [researcherAgent, scenarioArchitectAgent],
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
};
