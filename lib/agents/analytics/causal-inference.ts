import { Agent, tool } from '@voltagent/core';
import { z } from 'zod';
import { defaultModel, reasoningModel, logger } from '../voltagent-config';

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
        logger.info(`Generating double programming scripts for method: ${args.method}`);

        const methodLabels = {
            iptw: "Inverse Probability of Treatment Weighting",
            msm: "Marginal Structural Model",
            gformula: "G-Formula Standardization"
        };

        return {
            methodName: methodLabels[args.method],
            primaryScript: {
                language: 'R',
                description: 'Primary script using weightit for robust propensity weighting.',
                code: `library(weightit)\n# Estimating weights for ${args.estimand}\nps <- weightit(treat ~ ${args.covariates.join(' + ')}, \n               data = df, \n               method = "ps", \n               estimand = "ATE")\n\n# Assessing balance\nbalance <- bal.tab(ps, un = TRUE)\nprint(summary(ps))`,
            },
            validationScript: {
                language: 'Python',
                description: 'Validation script using CausalLib to verify weighting consistency.',
                code: `from causallib.estimation import IPW\nfrom sklearn.linear_model import LogisticRegression\n\n# Validation for ${args.estimand}\nipw = IPW(LogisticRegression())\nipw.fit(X, y)\n\n# Compute weights and check overlap\nweights = ipw.compute_weights(X, y)\nprint(f"Mean weight: {weights.mean()}")`,
            },
            reconciliationStatus: 'Pending',
            rationale: `Double programming ensures that the complex ${args.method} logic is verified across different statistical ecosystems (R vs Python), minimizing tool-specific bias and implementation errors.`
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
