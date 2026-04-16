import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, defaultModel, fastModel } from '@/lib/agents/voltagent-config';

/**
 * Insights Workflow (Mastra Implementation)
 * Provides strategic storytelling and simulation for the Insights module.
 */

// 1. Step: Insights Routing
const routeStep = createStep({
    id: 'insights-router',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ intent: z.enum(['concierge', 'simulator', 'artist', 'storyteller', 'unknown']) }),
    execute: async ({ inputData: input }) => {
        const result = await fastModel.generate({
            prompt: `Insights Request: "${input.query}". Classify intent: concierge, simulator (what-if), artist (creative), storyteller (narrative), or unknown.`,
            output: 'object',
            schema: z.object({
                intent: z.enum(['concierge', 'simulator', 'artist', 'storyteller', 'unknown'])
            })
        });
        return result.object;
    }
});

// 2. Step: Insights Generation
const generateStep = createStep({
    id: 'insights-generate',
    inputSchema: z.object({ query: z.string(), intent: z.string() }),
    outputSchema: z.object({ narrative: z.string() }),
    execute: async ({ inputData: input }) => {
        const { text } = await defaultModel.generate({
            prompt: `Context: Blackwell Platform Insights\nIntent: ${input.intent}\nQuery: ${input.query}\n\nDeliver a high-fidelity strategic insight narrative.`
        });
        return { narrative: text };
    }
});

// 3. Define Workflow
export const insightsWorkflow = createWorkflow({
    id: 'insights-v2',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({
        intent: z.string(),
        narrative: z.string()
    })
})
    .step(routeStep)
    .step(generateStep, {
        variables: {
            query: { stepId: 'INIT', path: 'query' },
            intent: { stepId: 'insights-router', path: 'intent' }
        }
    })
    .commit();
