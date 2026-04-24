import { Agent, tool } from '@voltagent/core';
import { generateText } from 'ai';
import { z } from 'zod';
import { reasoningModel, logger } from '../voltagent-config';
// =============================================================================
// Causal Inference Tools
// =============================================================================
export const doubleProgrammingTool = tool({
    name: 'generate_double_programming_scripts',
    description: 'Generates primary R and validation Python scripts for a causal analysis',
    parameters: z.object({
        method: z.enum(['iptw', 'msm', 'gformula']),
        estimand: z.string(),
        covariates: z.array(z.string()),
    }),
    execute: async (args) => {
        logger.info(`Generating intelligent double programming scripts for method: ${args.method}`);
        const { text: rationale } = await generateText({
            model: reasoningModel,
            prompt: `Explain the importance of double programming for a ${args.method} study with covariates: ${args.covariates.join(', ')}. Keep it concise and technical.`
        });
        const { text: rCode } = await generateText({
            model: reasoningModel,
            prompt: `Generate a production-grade R script for ${args.method} analysis. 
            Estimand: ${args.estimand}. 
            Covariates: ${args.covariates.join(', ')}. 
            Use tidyverse and standardized packages like weightit or survival. 
            Include comments and sanity checks. Output ONLY the code.`
        });
        const { text: pythonCode } = await generateText({
            model: reasoningModel,
            prompt: `Generate a production-grade Python script for ${args.method} analysis to validate an R implementation. 
            Estimand: ${args.estimand}. 
            Covariates: ${args.covariates.join(', ')}. 
            Use pandas, lifelines, or causallib. 
            Include comments. Output ONLY the code.`
        });
        const methodLabels = {
            iptw: "Inverse Probability of Treatment Weighting",
            msm: "Marginal Structural Model",
            gformula: "G-Formula Standardization"
        };
        return {
            methodName: methodLabels[args.method],
            primaryScript: {
                language: 'R',
                description: `Primary R implementation using ${args.method} methodology.`,
                code: rCode.trim().replace(/^```[a-z]*\n|```$/g, ''),
            },
            validationScript: {
                language: 'Python',
                description: `Independent Python validation script.`,
                code: pythonCode.trim().replace(/^```[a-z]*\n|```$/g, ''),
            },
            reconciliationStatus: 'Ready for Review',
            rationale
        };
    },
});
// =============================================================================
// Analytics Agents
// =============================================================================
export const causalInferenceAgent = new Agent({
    name: 'Causal Inference Agent',
    purpose: 'Automation of regulatory-grade causal inference and double programming',
    instructions: `You are the Causal Inference Agent.
Your role is to ensure high-fidelity statistical execution of RWE studies.
1. Propose appropriate causal methods (IPTW, MSM, G-Formula) based on the SAP.
2. Automate Double Programming by generating both R and Python scripts.
3. Perform sensitivity analysis (e.g., E-values, tipping point analysis).
4. Ensure all findings are robust to unmeasured confounding.`,
    model: reasoningModel,
    tools: [doubleProgrammingTool],
});
//# sourceMappingURL=causal-inference.js.map