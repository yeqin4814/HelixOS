/**
 * Evidence Platform Orchestrator — Unified Graph Orchestration (Finding F3)
 *
 * Implements the AbstractOrchestrator pattern to ensure consistent telemetry,
 * middleware execution, and context-awareness during study design.
 */

import { z } from 'zod';
import { AbstractOrchestrator } from './core/abstract-orchestrator';
import { 
    createRunContext, 
    runMiddlewareStage, 
    isBlocked, 
    getBlockReason, 
    type AgentRunContext 
} from './agent-middleware';
import { logger } from './voltagent-config';
import { registerEvidenceAgent } from './platform-agents';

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

export class EvidenceOrchestrator extends AbstractOrchestrator<any> {
  protected readonly agentId = 'evidence-agent';
  public readonly agentName = 'Evidence Agent';

  public getSubAgents() {
    return [
        { name: 'The Researcher', purpose: 'TTE framework definition and causal architecture' },
        { name: 'The Scenario Architect', purpose: 'Protocol scenario generation and scoring' },
        { name: 'The Feasibility Analyst', purpose: 'SPIFD-based data source and cohort evaluation' },
        { name: 'The Medical Writer', purpose: 'Regulatory-grade clinical narrative generation' },
        { name: 'The Integrity Auditor', purpose: 'Part 11 compliance and immutable audit trails' }
    ];
  }

  /**
   * Implementation of the Evidence Platform Graph execution.
   */
  protected async performWork(ctx: AgentRunContext, threadId: string): Promise<any> {
    // Check if middleware blocked the request (e.g. guardrails)
    if (isBlocked(ctx)) {
        return {
            text: getBlockReason(ctx) || 'Request blocked by guardrails.',
            state: { finalResponse: getBlockReason(ctx), telemetry: { startTime: ctx.startTime, endTime: Date.now(), tokenUsage: 0 } },
            traces: ctx.traces,
            governance: ctx.governance,
        };
    }

    const { runEvidenceGraph } = await import('./orchestration/evidence-graph');
    
    // Execute the Multi-Agent Evidence Graph
    const graphResult = (await runEvidenceGraph(ctx.request, threadId)) as any;

    // Update context for middleware/telemetry
    ctx.intent = graphResult.intent as any;
    ctx.results = graphResult.results;

    return {
        text: graphResult.finalResponse,
        state: graphResult,
        traces: ctx.traces,
        governance: ctx.governance,
        threadId
    };
  }

  /**
   * Specialized error handling for evidence generation.
   */
  protected handleError(error: any, ctx: AgentRunContext): any {
    logger.error(`[Evidence Orchestrator] Execution failed: ${error}`);
    return {
        text: "The Evidence Platform encountered an error while orchestrating the study design.",
        error: error.message,
        state: { finalResponse: "Error during orchestration." },
        traces: ctx.traces
    };
  }
}

// Singleton for the platform registry
const orchestrator = new EvidenceOrchestrator();

/**
 * Procedural bridge for Evidence Platform integration
 */
export const evidencePlatformOrchestrator = {
    name: orchestrator.agentName,
    purpose: 'Orchestration of RWE studies, causal inference, and regulatory reporting',
    version: '2.0.0-GRAPH',
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: async (message: string, options: { threadId?: string } = {}) => {
        return orchestrator.execute(message, options.threadId);
    }
};

// Auto-register with the platform registry
registerEvidenceAgent(evidencePlatformOrchestrator as any);
