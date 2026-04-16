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
    inputSchema: z.object({ query: z.string(), intent: z.string() }),
    outputSchema: z.object({ results: z.any() }),
    execute: async ({ inputData: input }) => {
        let results: any = {};
        
        try {
            if (input.intent === 'query') {
                const res = await (calculatorAgent as any).generateText(input.query);
                results = { calculator: res.state };
            } else if (input.intent === 'forecast') {
                const res = await (forecasterAgent as any).generateText(input.query);
                results = { forecaster: res.state };
            } else if (input.intent === 'alert') {
                const res = await (alerterAgent as any).generateText(input.query);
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
    inputSchema: z.object({ query: z.string(), results: z.any() }),
    outputSchema: z.object({ brief: z.string() }),
    execute: async ({ inputData: input }) => {
        const { text } = await defaultModel.generate({
            prompt: `Analytical Query: ${input.query}\nResults: ${JSON.stringify(input.results)}\n\nProvide an executive analytical summary.`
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
    .step(routeStep)
    .step(executeStep, {
        variables: {
            query: { stepId: 'INIT', path: 'query' },
            intent: { stepId: 'kpi-router', path: 'intent' }
        }
    })
    .step(synthesisStep, {
        variables: {
            query: { stepId: 'INIT', path: 'query' },
            results: { stepId: 'kpi-execute', path: 'results' }
        }
    })
    .commit();
