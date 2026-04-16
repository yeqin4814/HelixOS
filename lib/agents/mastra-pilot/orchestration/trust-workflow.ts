import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, defaultModel, fastModel } from '@/lib/agents/voltagent-config';

/**
 * Trust Workflow (Mastra Implementation)
 * Evaluates compliance, risk, and governance across platform models.
 */

// 1. Step: Trust Routing
const routeStep = createStep({
    id: 'trust-router',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ intent: z.enum(['compliance', 'risk', 'governance', 'unknown']) }),
    execute: async ({ inputData: input }) => {
        const result = await fastModel.generate({
            prompt: `Trust Request: "${input.query}". Classify intent: compliance, risk, governance, or unknown.`,
            output: 'object',
            schema: z.object({
                intent: z.enum(['compliance', 'risk', 'governance', 'unknown'])
            })
        });
        return result.object;
    }
});

// 2. Step: Trust Assessment
const assessStep = createStep({
    id: 'trust-assessment',
    inputSchema: z.any(),
    outputSchema: z.object({ 
        trustScore: z.number().min(0).max(100),
        verdict: z.string(),
        flags: z.array(z.string())
    }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const router = getStepResult<{ intent: string }>('trust-router');

        const result = await defaultModel.generate({
            prompt: `You are the Helix Blackwell Trust Advisor. 
            Evaluate trust for intent: ${router?.intent}. 
            Metadata: ${init?.query}`,
            output: 'object',
            schema: z.object({
                trustScore: z.number().min(0).max(100),
                verdict: z.string(),
                flags: z.array(z.string())
            })
        });
        return result.object;
    }
});

// 3. Define Workflow
export const trustWorkflow = createWorkflow({
    id: 'trust-v2',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({
        intent: z.string(),
        trustScore: z.number(),
        verdict: z.string()
    })
})
    .then(routeStep)
    .then(assessStep)
    .commit();
