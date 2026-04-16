import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { logger, reasoningModel } from '@/lib/agents/voltagent-config';
import { watchmanOrchestrator } from '@/lib/agents/quality/watchman-orchestrator';
import { auditorOrchestrator } from '@/lib/agents/quality/auditor-orchestrator';

/**
 * Quality Workflow (Mastra Implementation)
 * Provides production-grade orchestration for the Quality Center.
 */

// 1. Step: Intent Classification (Deterministic Regex Logic)
const classifyStep = createStep({
    id: 'classify-intent',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ intent: z.enum(['audit', 'kpi', 'mitigate', 'unknown']) }),
    execute: async ({ inputData: input }) => {
        const query = input.query.toLowerCase();
        let intent: 'audit' | 'kpi' | 'mitigate' | 'unknown' = 'unknown';

        if (query.match(/audit|compliance|rule|score|policy/i)) {
            intent = 'audit';
        } else if (query.match(/kpi|performance|metric|accuracy|rate/i)) {
            intent = 'kpi';
        } else if (query.match(/mitigate|fix|remediate|anomaly|drift/i)) {
            intent = 'mitigate';
        }

        return { intent };
    }
});

// 2. Step: Auditor Execution
const auditorStep = createStep({
    id: 'run-auditor',
    inputSchema: z.object({ query: z.string(), enabled: z.boolean() }),
    outputSchema: z.object({ result: z.any() }),
    execute: async ({ inputData: input }) => {
        if (!input.enabled) return { result: null };
        const auditRes = await (auditorOrchestrator as any).generateText(input.query, { skipSummary: true });
        return { result: auditRes.state };
    }
});

// 3. Step: Watchman Execution
const watchmanStep = createStep({
    id: 'run-watchman',
    inputSchema: z.object({ query: z.string(), enabled: z.boolean() }),
    outputSchema: z.object({ result: z.any() }),
    execute: async ({ inputData: input }) => {
        if (!input.enabled) return { result: null };
        const tableName = input.query.match(/table\s+['"]?(\w+)['"]?/i)?.[1] || 'PATIENT_CORE';
        const result = await watchmanOrchestrator.execute(tableName, { skipSummary: true });
        return { result };
    }
});

// 4. Step: Synthesis (Reasoning LLM)
const synthesisStep = createStep({
    id: 'quality-synthesis',
    inputSchema: z.object({ 
        query: z.string(),
        auditResults: z.any(),
        watchmanResults: z.any()
    }),
    outputSchema: z.object({
        score: z.number(),
        status: z.string(),
        findings: z.array(z.string()),
        recommendation: z.string()
    }),
    execute: async ({ inputData: input }) => {
        const result = await reasoningModel.generate({
            prompt: `You are the Helix Blackwell Quality Auditor.
            Analyze this clinical quality data:
            Query: ${input.query}
            Auditor Results: ${JSON.stringify(input.auditResults)}
            Watchman Results: ${JSON.stringify(input.watchmanResults)}
            
            Return an evidence-based quality assessment with score (0-100), status, findings, and recommendation.`,
            output: 'object',
            schema: z.object({
                score: z.number().min(0).max(100),
                status: z.enum(['pass', 'warn', 'fail']),
                findings: z.array(z.string()),
                recommendation: z.string()
            })
        });

        return result.object;
    }
});

// 5. Define Workflow
export const qualityWorkflow = createWorkflow({
    id: 'quality-center-v2',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({
        score: z.number(),
        status: z.string(),
        findings: z.array(z.string()),
        recommendation: z.string()
    })
})
    .step(classifyStep)
    .parallel([auditorStep, watchmanStep], {
        variables: {
            'run-auditor': {
                query: { stepId: 'INIT', path: 'query' },
                enabled: { stepId: 'classify-intent', path: 'intent', transform: (i) => i === 'audit' || i === 'kpi' || i === 'unknown' }
            },
            'run-watchman': {
                query: { stepId: 'INIT', path: 'query' },
                enabled: { stepId: 'classify-intent', path: 'intent', transform: (i) => i === 'audit' || i === 'mitigate' || i === 'unknown' }
            }
        }
    })
    .step(synthesisStep, {
        variables: {
            query: { stepId: 'INIT', path: 'query' },
            auditResults: { stepId: 'run-auditor', path: 'result' },
            watchmanResults: { stepId: 'run-watchman', path: 'result' }
        }
    })
    .commit();
