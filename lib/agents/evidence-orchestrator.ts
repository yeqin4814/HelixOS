/**
 * Evidence Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { z } from 'zod';
import { generateText, tool } from 'ai';
import { defaultModel, logger, reasoningModel } from './voltagent-config';
import { tteFrameworkTool, scenarioTool } from './evidence-agents';
import { getOntologyContextByDomain, OntologyObject, OntologyAction } from '../semantic-registry';
import { dispatchSemanticAction } from '../actions/semantic-actions';
import {
    createAgentPipeline,
    createRunContext,
    runMiddlewareStage,
    isBlocked,
    getBlockReason,
    type AgentRunContext,
} from './agent-middleware';

export const EvidencePlatformStateSchema = z.object({
    requestId: z.string(),
    request: z.string(),
    intent: z.enum(['design', 'analytics', 'reporting', 'scoring', 'unknown']),
    results: z.record(z.string(), z.any()).default({}),
    finalResponse: z.string().optional(),
    telemetry: z.object({
        startTime: z.number(),
        endTime: z.number().optional(),
        tokenUsage: z.number().default(0),
    }),
});

export type EvidencePlatformState = z.infer<typeof EvidencePlatformStateSchema>;

const middlewarePipeline = createAgentPipeline();

export const evidencePlatformOrchestrator = {
    name: 'Evidence Agent',
    purpose: 'Orchestration of RWE studies, causal inference, and regulatory reporting',
    version: '2.0.0-GRAPH',
    getSubAgents: () => [
        { name: 'The Researcher', purpose: 'TTE framework definition and causal architecture' },
        { name: 'The Scenario Architect', purpose: 'Protocol scenario generation and scoring' },
        { name: 'The Feasibility Analyst', purpose: 'SPIFD-based data source and cohort evaluation' },
        { name: 'The Medical Writer', purpose: 'Regulatory-grade clinical narrative generation' },
        { name: 'The Integrity Auditor', purpose: 'Part 11 compliance and immutable audit trails' }
    ],
    generateText: async (message: string, options: { threadId?: string } = {}) => {
        const threadId = options.threadId || `evidence-${message.substring(0, 5)}-${Date.now()}`;
        
        // Create middleware context
        const ctx = createRunContext('evidence-agent', 'Evidence Agent', message);

        // Pre-run guardrails & trace init
        await runMiddlewareStage('beforeRun', middlewarePipeline, ctx);

        if (isBlocked(ctx)) {
            return {
                text: getBlockReason(ctx) || 'Request blocked by guardrails.',
                state: { finalResponse: getBlockReason(ctx), telemetry: { startTime: ctx.startTime, endTime: Date.now(), tokenUsage: 0 } },
                traces: ctx.traces,
                governance: ctx.governance,
            };
        }

        logger.info(`[Evidence Orchestrator] INVOKING GRAPH -> Thread: ${threadId}`);
        const { runEvidenceGraph } = await import('./orchestration/evidence-graph');
        const graphResult = (await runEvidenceGraph(message, threadId)) as any;

        // Update context for middleware analytics
        ctx.intent = graphResult.intent as any;
        ctx.results = graphResult.results;

        // Post-run traceability
        await runMiddlewareStage('afterRun', middlewarePipeline, ctx);

        return {
            text: graphResult.finalResponse,
            state: graphResult,
            traces: ctx.traces,
            governance: ctx.governance,
            threadId
        };
    }
};

