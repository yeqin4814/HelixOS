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
    inputSchema: z.any(),
    outputSchema: z.object({ result: z.any() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const classify = getStepResult<{ intent: string }>('classify-intent');
        const enabled = classify?.intent === 'audit' || classify?.intent === 'kpi' || classify?.intent === 'unknown';
        if (!enabled) return { result: null };
        const auditRes = await (auditorOrchestrator as any).generateText(init.query, { skipSummary: true });
        return { result: auditRes.state };
    }
});

// 3. Step: Watchman Execution
const watchmanStep = createStep({
    id: 'run-watchman',
    inputSchema: z.any(),
    outputSchema: z.object({ result: z.any() }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const classify = getStepResult<{ intent: string }>('classify-intent');
        const enabled = classify?.intent === 'audit' || classify?.intent === 'mitigate' || classify?.intent === 'unknown';
        if (!enabled) return { result: null };
        const tableName = init.query.match(/table\s+['"]?(\w+)['"]?/i)?.[1] || 'PATIENT_CORE';
        const result = await watchmanOrchestrator.execute(tableName, { skipSummary: true });
        return { result };
    }
});

// 4. Step: Synthesis (Reasoning LLM)
const synthesisStep = createStep({
    id: 'quality-synthesis',
    inputSchema: z.any(),
    outputSchema: z.object({
        score: z.number(),
        status: z.string(),
        findings: z.array(z.string()),
        recommendation: z.string()
    }),
    execute: async ({ getInitData, getStepResult }) => {
        const init = getInitData<{ query: string }>();
        const audit = getStepResult<{ result: any }>('run-auditor');
        const watchman = getStepResult<{ result: any }>('run-watchman');

        const result = await reasoningModel.generate({
            prompt: `You are the Helix Blackwell Quality Auditor.
            Analyze this clinical quality data:
            Query: ${init.query}
            Auditor Results: ${JSON.stringify(audit?.result)}
            Watchman Results: ${JSON.stringify(watchman?.result)}
            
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
    .then(classifyStep)
    .parallel([auditorStep, watchmanStep])
    .then(synthesisStep)
    .commit();
