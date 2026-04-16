import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, defaultModel, reasoningModel, fastModel } from '@/lib/agents/voltagent-config';
import { tteFrameworkTool, scenarioTool } from '@/lib/agents/evidence-agents';

/**
 * Enterprise Evidence Workflow (Mastra Implementation)
 * Orchestrates RWE study design, scenario planning, and causal analysis.
 */

// 1. Step: Intent Classification
const classifyStep = createStep({
    id: 'evidence-classifier',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ intent: z.enum(['design', 'analytics', 'reporting', 'scoring', 'unknown']) }),
    execute: async ({ inputData: input }) => {
        const result = await fastModel.generate({
            prompt: `Evidence Request: "${input.query}". Classify intent: design, analytics, reporting, scoring, or unknown.`,
            output: 'object',
            schema: z.object({
                intent: z.enum(['design', 'analytics', 'reporting', 'scoring', 'unknown'])
            })
        });
        return result.object;
    }
});

// 2. Step: Execution Dispatch
const dispatchStep = createStep({
    id: 'evidence-dispatch',
    inputSchema: z.object({ query: z.string(), intent: z.string() }),
    outputSchema: z.object({ results: z.any() }),
    execute: async ({ inputData: input }) => {
        let results: any = {};
        if (input.intent === 'design') {
            const [tte, scenarios] = await Promise.all([
                (tteFrameworkTool as any).execute({ concept: input.query }),
                (scenarioTool as any).execute({ concept: input.query })
            ]);
            results = { design: { tte, scenarios } };
        } else {
            results = { general: "Operation initiated." };
        }
        return { results };
    }
});

// 3. Step: Analyst Synthesis
const synthesisStep = createStep({
    id: 'evidence-synthesis',
    inputSchema: z.object({ query: z.string(), results: z.any() }),
    outputSchema: z.object({ response: z.string() }),
    execute: async ({ inputData: input }) => {
        const { text } = await reasoningModel.generate({
            prompt: `You are the Enterprise Evidence Analyst. 
            Request: ${input.query}
            Results: ${JSON.stringify(input.results)}
            Synthesize the final analytical response.`
        });
        return { response: text };
    }
});

// 4. Define Workflow
export const evidenceWorkflow = createWorkflow({
    id: 'evidence-v2',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({
        intent: z.string(),
        results: z.any(),
        response: z.string()
    })
})
    .step(classifyStep)
    .step(dispatchStep, {
        variables: {
            query: { stepId: 'INIT', path: 'query' },
            intent: { stepId: 'evidence-classifier', path: 'intent' }
        }
    })
    .step(synthesisStep, {
        variables: {
            query: { stepId: 'INIT', path: 'query' },
            results: { stepId: 'evidence-dispatch', path: 'results' }
        }
    })
    .commit();
