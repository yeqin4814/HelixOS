import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, defaultModel, fastModel } from '@/lib/agents/voltagent-config';
import { crawlerAgent, indexerAgent, semanticistAgent } from '@/lib/agents/search/sub-agents';

/**
 * Search Workflow (Mastra Implementation)
 * Provides high-speed routing and synthesis for the Search module.
 */

// 1. Step: Intent Routing
const routeStep = createStep({
    id: 'search-router',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ intent: z.enum(['discovery', 'recommendation', 'performance', 'unknown']) }),
    execute: async ({ inputData: input }) => {
        const result = await fastModel.generate({
            prompt: `Query: "${input.query}". Classify search intent: discovery (finding new data), recommendation (finding related items), performance (indexing/speed), or unknown.`,
            output: 'object',
            schema: z.object({
                intent: z.enum(['discovery', 'recommendation', 'performance', 'unknown'])
            })
        });
        return result.object;
    }
});

// 2. Step: Dispatch (Domain Execution)
const dispatchStep = createStep({
    id: 'search-dispatch',
    inputSchema: z.any(),
    outputSchema: z.object({ results: z.any() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const router = getStepResult<{ intent: string }>('search-router');
        const intent = router?.intent || 'unknown';
        const query = init?.query || '';

        let results: any = {};
        
        try {
            if (intent === 'discovery') {
                const res = await (crawlerAgent as any).generateText(query);
                results = { crawler: res.state };
            } else if (intent === 'recommendation') {
                const res = await (semanticistAgent as any).generateText(query);
                results = { semanticist: res.state };
            } else if (intent === 'performance') {
                const res = await (indexerAgent as any).generateText(query);
                results = { indexer: res.state };
            }
        } catch (e) {
            results = { error: `Dispatch failed: ${e}` };
        }
        
        return { results };
    }
});

// 3. Step: Synthesis
const synthesisStep = createStep({
    id: 'search-synthesis',
    inputSchema: z.any(),
    outputSchema: z.object({ brief: z.string() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const execution = getStepResult<{ results: any }>('search-dispatch');

        const { text } = await defaultModel.generate({
            prompt: `Search Query: ${init?.query}\nResults: ${JSON.stringify(execution?.results)}\n\nProvide a concise search insight.`
        });
        return { brief: text };
    }
});

// 4. Define Workflow
export const searchWorkflow = createWorkflow({
    id: 'search-v2',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({
        intent: z.string(),
        results: z.any(),
        brief: z.string()
    })
})
    .then(routeStep)
    .then(dispatchStep)
    .then(synthesisStep)
    .commit();
