import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, defaultModel, fastModel } from '@/lib/agents/voltagent-config';

/**
 * Policy Workflow (Mastra Implementation)
 * Provides governance orchestration for the Policy module.
 */

// 1. Step: Policy Routing
const routeStep = createStep({
    id: 'policy-router',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ intent: z.enum(['access', 'quality', 'registry', 'insights', 'trust', 'unknown']) }),
    execute: async ({ inputData: input }) => {
        const result = await fastModel.generate({
            prompt: `Policy Request: "${input.query}". Classify intent: access, quality, registry, insights, trust, or unknown.`,
            output: 'object',
            schema: z.object({
                intent: z.enum(['access', 'quality', 'registry', 'insights', 'trust', 'unknown'])
            })
        });
        return result.object;
    }
});

// 2. Step: Policy Execution (Domain Logic)
const executeStep = createStep({
    id: 'policy-execute',
    inputSchema: z.any(),
    outputSchema: z.object({ results: z.any() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const router = getStepResult<{ intent: string }>('policy-router');

        const intent = router?.intent || 'unknown';
        const results: any = { status: 'analyzing', intent };
        
        if (intent === 'access') {
            results.governance = 'Delegated to Access Governance';
        } else if (intent === 'quality') {
            results.governance = 'Delegated to Quality Compliance';
        } else {
            results.governance = 'Policy enforcement initiated.';
        }
        
        return { results };
    }
});

// 3. Step: Policy Synthesis
const synthesisStep = createStep({
    id: 'policy-synthesis',
    inputSchema: z.any(),
    outputSchema: z.object({ brief: z.string() }),
    execute: async ({ getStepResult }) => {
        const execution = getStepResult<{ results: any }>('policy-execute');

        const { text } = await defaultModel.generate({
            prompt: `Policy Intent: ${execution?.results?.intent}\nResults: ${JSON.stringify(execution?.results)}\n\nProvide the final policy synthesis.`
        });
        return { brief: text };
    }
});

// 4. Define Workflow
export const policyWorkflow = createWorkflow({
    id: 'policy-v2',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({
        intent: z.string(),
        results: z.any(),
        brief: z.string()
    })
})
    .then(routeStep)
    .then(executeStep)
    .then(synthesisStep)
    .commit();
