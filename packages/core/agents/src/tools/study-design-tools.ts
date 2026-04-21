import { generateText } from 'ai';
import { tool } from '@voltagent/core';
import { z } from 'zod';
import { defaultModel, fastModel, reasoningModel, logger } from '../voltagent-config';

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
                studyName: `Emulated Trial: \${args.concept.slice(0, 30)}...`,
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
        logger.info(`Analyzing gaps for: \${studyObjective}`);
        const { text: result } = await generateText({
            model: reasoningModel,
            prompt: `Analyze evidence gaps for a study with objective: "\${studyObjective}" in population: "\${targetPopulation}".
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
        logger.info(`Generating protocol scenario options for: \${args.studyName}`);
        
        const prompt = `
            Based on this TTE Framework:
            \${JSON.stringify(args, null, 2)}
            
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
            logger.error(`Scenario Generation failed: \${error}`);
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
