import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, defaultModel, fastModel } from '@/lib/agents/voltagent-config';

/**
 * Access Workflow (Mastra Implementation)
 * Manages identity, roll-based access, and clinical data governance.
 */

// 1. Step: Access Routing
const routeStep = createStep({
    id: 'access-router',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ intent: z.enum(['identity', 'role', 'oncology', 'unknown']) }),
    execute: async ({ inputData: input }) => {
        const result = await fastModel.generate({
            prompt: `Access Request: "${input.query}". Classify intent: identity (user check), role (permission check), oncology (special clinical access), or unknown.`,
            output: 'object',
            schema: z.object({
                intent: z.enum(['identity', 'role', 'oncology', 'unknown'])
            })
        });
        return result.object;
    }
});

// 2. Step: Policy Fulfillment
const fulfillStep = createStep({
    id: 'access-fulfillment',
    inputSchema: z.any(),
    outputSchema: z.object({ 
        granted: z.boolean(),
        reason: z.string(),
        scope: z.array(z.string())
    }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const router = getStepResult<{ intent: string }>('access-router');

        const result = await defaultModel.generate({
            prompt: `You are the Helix Blackwell Access Controller. 
            Evaluate access for intent: ${router?.intent}. 
            Source Request: ${init?.query}`,
            output: 'object',
            schema: z.object({
                granted: z.boolean(),
                reason: z.string(),
                scope: z.array(z.string())
            })
        });
        return result.object;
    }
});

// 3. Define Workflow
export const accessWorkflow = createWorkflow({
    id: 'access-v2',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({
        intent: z.string(),
        granted: z.boolean(),
        reason: z.string()
    })
})
    .then(routeStep)
    .then(fulfillStep)
    .commit();
