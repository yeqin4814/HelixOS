import { z } from 'zod';
import { GraphOrchestrator } from './core/graph-orchestrator';
import { type AgentRunContext } from './agent-middleware';
import { logger } from './voltagent-config';
import { registerEvidenceAgent } from './platform-agents';
import { evidenceGraph, type EvidenceState } from './evidence-graph';

export class EvidenceOrchestrator extends GraphOrchestrator<EvidenceState, any> {
    protected readonly agentId = 'evidence-agent';
    public readonly agentName = 'Evidence Agent';

    constructor() {
        super(evidenceGraph);
    }

    protected mapContextToState(ctx: AgentRunContext): EvidenceState {
        return {
            query: ctx.request,
            intent: 'unknown',
            results: null,
            finalResponse: null
        };
    }

    protected mapStateToResult(state: EvidenceState, ctx: AgentRunContext): any {
        return state.finalResponse || { error: "Synthesis failed" };
    }

    public getSubAgents() {
        return [
            { name: 'The Researcher', purpose: 'TTE framework definition and causal architecture' },
            { name: 'The Scenario Architect', purpose: 'Protocol scenario generation and scoring' },
            { name: 'The Feasibility Analyst', purpose: 'SPIFD-based data source and cohort evaluation' },
            { name: 'The Medical Writer', purpose: 'Regulatory-grade clinical narrative generation' },
            { name: 'The Integrity Auditor', purpose: 'Part 11 compliance and immutable audit trails' }
        ];
    }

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
    version: '3.0.0-GRAPH',
    getSubAgents: () => orchestrator.getSubAgents(),
    generateText: async (message: string, options: { threadId?: string } = {}) => {
        return orchestrator.execute(message, options.threadId);
    }
};

// Auto-register with the platform registry
registerEvidenceAgent(evidencePlatformOrchestrator as any);
