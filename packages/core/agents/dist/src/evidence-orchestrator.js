/**
 * Evidence Platform Orchestrator — Unified Graph Orchestration (Finding F3)
 *
 * Implements the AbstractOrchestrator pattern to ensure consistent telemetry,
 * middleware execution, and context-awareness during study design.
 * Pending migration from Mastra to LangGraph.
 */
import { z } from 'zod';
import { AbstractOrchestrator } from './core/abstract-orchestrator';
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
export class EvidenceOrchestrator extends AbstractOrchestrator {
    constructor() {
        super(...arguments);
        this.agentId = 'evidence-agent';
        this.agentName = 'Evidence Agent';
    }
    getSubAgents() {
        return [
            { name: 'The Researcher', purpose: 'TTE framework definition and causal architecture' },
            { name: 'The Scenario Architect', purpose: 'Protocol scenario generation and scoring' },
            { name: 'The Feasibility Analyst', purpose: 'SPIFD-based data source and cohort evaluation' },
            { name: 'The Medical Writer', purpose: 'Regulatory-grade clinical narrative generation' },
            { name: 'The Integrity Auditor', purpose: 'Part 11 compliance and immutable audit trails' }
        ];
    }
    async performWork(ctx, threadId) {
        logger.info(`[Evidence Orchestrator] Pending LangGraph migration — returning stub response`);
        return {
            text: "Evidence Agent is pending migration to LangGraph.",
            state: {},
            traces: ctx.traces,
            threadId,
        };
    }
    handleError(error, ctx) {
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
    version: '3.0.0-LANGGRAPH',
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: async (message, options = {}) => {
        return orchestrator.execute(message, options.threadId);
    }
};
// Auto-register with the platform registry
registerEvidenceAgent(evidencePlatformOrchestrator);
//# sourceMappingURL=evidence-orchestrator.js.map