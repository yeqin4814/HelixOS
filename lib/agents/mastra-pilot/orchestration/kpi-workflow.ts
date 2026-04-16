import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, defaultModel, fastModel } from '@/lib/agents/voltagent-config';
import { calculatorAgent, forecasterAgent, alerterAgent } from '@/lib/agents/kpi/sub-agents';

/**
 * KPI Workflow (Mastra Implementation)
 * Provides analytical orchestration for metrics and forecasting.
 */

// 1. Step: KPI Routing
const routeStep = createStep({
    id: 'kpi-router',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ intent: z.enum(['query', 'forecast', 'alert', 'unknown']) }),
    execute: async ({ inputData: input }) => {
        const result = await fastModel.generate({
            prompt: `KPI Request: "${input.query}". Classify intent: query (metrics lookup), forecast (prediction), alert (threshold monitoring), or unknown.`,
            output: 'object',
            schema: z.object({
                intent: z.enum(['query', 'forecast', 'alert', 'unknown'])
            })
        });
        return result.object;
    }
});

// 2. Step: KPI Execution (Dispatch)
const executeStep = createStep({
    id: 'kpi-execute',
    inputSchema: z.any(),
    outputSchema: z.object({ results: z.any() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const router = getStepResult<{ intent: string }>('kpi-router');
        const intent = router?.intent || 'unknown';
        const query = init?.query || '';

        let results: any = {};
        
        try {
            if (intent === 'query') {
                const res = await (calculatorAgent as any).generateText(query);
                results = { calculator: res.state };
            } else if (intent === 'forecast') {
                const res = await (forecasterAgent as any).generateText(query);
                results = { forecaster: res.state };
            } else if (intent === 'alert') {
                const res = await (alerterAgent as any).generateText(query);
                results = { alerter: res.state };
            }
        } catch (e) {
            results = { error: `Analytics failed: ${e}` };
        }
        
        return { results };
    }
});

// 3. Step: KPI Synthesis
const synthesisStep = createStep({
    id: 'kpi-synthesis',
    inputSchema: z.any(),
    outputSchema: z.object({ brief: z.string() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const execution = getStepResult<{ results: any }>('kpi-execute');

        const { text } = await defaultModel.generate({
            prompt: `Analytical Query: ${init?.query}\nResults: ${JSON.stringify(execution?.results)}\n\nProvide an executive analytical summary.`
        });
        return { brief: text };
    }
});

// 4. Define Workflow
export const kpiWorkflow = createWorkflow({
    id: 'kpi-v2',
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
