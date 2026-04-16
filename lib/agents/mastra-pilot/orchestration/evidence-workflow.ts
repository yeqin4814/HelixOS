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
    inputSchema: z.any(),
    outputSchema: z.object({ results: z.any() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const router = getStepResult<{ intent: string }>('evidence-classifier');
        const intent = router?.intent || 'unknown';
        const query = init?.query || '';

        let results: any = {};
        if (intent === 'design') {
            const [tte, scenarios] = await Promise.all([
                (tteFrameworkTool as any).execute({ concept: query }),
                (scenarioTool as any).execute({ concept: query })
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
    inputSchema: z.any(),
    outputSchema: z.object({ response: z.string() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const execution = getStepResult<{ results: any }>('evidence-dispatch');

        const { text } = await reasoningModel.generate({
            prompt: `You are the Enterprise Evidence Analyst. 
            Request: ${init?.query}
            Results: ${JSON.stringify(execution?.results)}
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
    .then(classifyStep)
    .then(dispatchStep)
    .then(synthesisStep)
    .commit();
