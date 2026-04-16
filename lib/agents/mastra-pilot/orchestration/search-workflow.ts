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
    inputSchema: z.object({ query: z.string(), intent: z.string() }),
    outputSchema: z.object({ results: z.any() }),
    execute: async ({ inputData: input }) => {
        let results: any = {};
        
        try {
            if (input.intent === 'discovery') {
                const res = await (crawlerAgent as any).generateText(input.query);
                results = { crawler: res.state };
            } else if (input.intent === 'recommendation') {
                const res = await (semanticistAgent as any).generateText(input.query);
                results = { semanticist: res.state };
            } else if (input.intent === 'performance') {
                const res = await (indexerAgent as any).generateText(input.query);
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
    inputSchema: z.object({ query: z.string(), results: z.any() }),
    outputSchema: z.object({ brief: z.string() }),
    execute: async ({ inputData: input }) => {
        const { text } = await defaultModel.generate({
            prompt: `Search Query: ${input.query}\nResults: ${JSON.stringify(input.results)}\n\nProvide a concise search insight.`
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
    .step(routeStep)
    .step(dispatchStep, {
        variables: {
            query: { stepId: 'INIT', path: 'query' },
            intent: { stepId: 'search-router', path: 'intent' }
        }
    })
    .step(synthesisStep, {
        variables: {
            query: { stepId: 'INIT', path: 'query' },
            results: { stepId: 'search-dispatch', path: 'results' }
        }
    })
    .commit();
