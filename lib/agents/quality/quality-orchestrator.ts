/**
 * Quality Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 2)
 * 
 * This orchestrator serves as the "Enterprise Router" (Supervisor) node.
 * It manages the delegation lifecycle across domain-specific agents
 * using a deterministic event-driven flow.
 */

import { z } from 'zod';
import { defaultModel, logger, reasoningModel } from '../voltagent-config';
import { watchmanOrchestrator } from './watchman-orchestrator';
import { auditorOrchestrator } from './auditor-orchestrator';
import { investigatorOrchestrator } from './investigator-orchestrator';
import { auditorAgent, investigatorAgent, diagnosticianAgent, governorAgent } from './sub-agents';

// =============================================================================
// State & Schema Definitions
// =============================================================================

export const QualityPlatformStateSchema = z.object({
    requestId: z.string(),
    request: z.string(),
    intent: z.enum(['observability', 'validation', 'anomaly', 'rca', 'governance', 'unknown']),
    delegation: z.object({
        targetAgent: z.string().optional(),
        handoffTimestamp: z.string().optional(),
        handoffStatus: z.enum(['pending', 'active', 'completed', 'verified', 'failed']).default('pending'),
    }),
    results: z.record(z.string(), z.any()).default({}),
    finalResponse: z.string().optional(),
    telemetry: z.object({
        startTime: z.number(),
        endTime: z.number().optional(),
        tokenUsage: z.number().default(0),
    }),
});

export type QualityPlatformState = z.infer<typeof QualityPlatformStateSchema>;

// =============================================================================
// Quality Platform Orchestrator (Microsoft Agent Framework Style)
// =============================================================================

class QualityOrchestrator {
    private state: QualityPlatformState;

    constructor(request: string) {
        this.state = {
            requestId: crypto.randomUUID(),
            request,
            intent: 'unknown',
            delegation: { handoffStatus: 'pending' },
            results: {},
            telemetry: { startTime: Date.now(), tokenUsage: 0 },
        };
    }

    /**
     * Node 1: Intent Recognition (Reasoning Node)
     * Maps user natural language to a platform-level "Intent"
     */
    private async classifyIntent() {
        logger.info(`[Quality Graph] Node: IntentClassification`);

        const prompt = `
            You are the Quality Platform Router for Helix OS.
            Analyze the following user request and classify it into exactly ONE intent.
            
            INTENTS:
            - observability: Checking table metadata (freshness, volume, schema drift).
            - validation: Running business rules, data constraints, or pass-rate audits.
            - anomaly: Deep analysis into patterns or unsupervised detection.
            - rca: Root cause analysis for a known failure.
            - governance: Exporting logs, reporting, or stakeholder updates.
            
            REQUEST: "${this.state.request}"
            
            Respond only with the intent name.
        `;

        try {
            const response = await (reasoningModel as any).call({ prompt });
            const rawIntent = typeof response === 'string' ? response.toLowerCase().trim() : response?.text?.toLowerCase()?.trim();

            if (['observability', 'validation', 'anomaly', 'rca', 'governance'].includes(rawIntent)) {
                this.state.intent = rawIntent as any;
            } else {
                this.state.intent = 'unknown';
            }
        } catch (e) {
            logger.error(`Intent classification failed: ${e}`);
            this.state.intent = 'unknown';
        }
    }

    /**
     * Node 2: Dynamic Delegation (Dispatch Node)
     * Routes the state to the appropriate sub-orchestrator or legacy agent
     */
    private async dispatchExecution() {
        logger.info(`[Quality Graph] Node: Dispatch -> ${this.state.intent}`);
        this.state.delegation.handoffTimestamp = new Date().toISOString();
        this.state.delegation.handoffStatus = 'active';

        try {
            switch (this.state.intent) {
                case 'observability':
                    // DISPATCH TO REFACTORED WATCHMAN
                    this.state.delegation.targetAgent = 'The Watchman (Refactored)';
                    // Extracting table name if possible (simple heuristic for POC)
                    const tableName = this.state.request.match(/table\s+([a-zA-Z0-9_]+)/i)?.[1] || "dataset_default";
                    this.state.results.watchman = await watchmanOrchestrator.execute(tableName);
                    break;

                case 'validation':
                    // DISPATCH TO REFACTORED AUDITOR
                    this.state.delegation.targetAgent = 'The Auditor (Refactored)';
                    const auditorRes = await auditorOrchestrator.generateText(this.state.request);
                    this.state.results.auditor = auditorRes.state;
                    break;

                case 'anomaly':
                    // DISPATCH TO REFACTORED INVESTIGATOR
                    this.state.delegation.targetAgent = 'The Investigator (Refactored)';
                    const investigatorRes = await investigatorOrchestrator.generateText(this.state.request);
                    this.state.results.investigator = investigatorRes.state;
                    break;

                case 'rca':
                    // FALLBACK TO LEGACY DIAGNOSTICIAN
                    this.state.delegation.targetAgent = 'The Diagnostician (Legacy)';
                    const rcaRes = await (diagnosticianAgent as any).generateText(this.state.request);
                    this.state.results.rca = rcaRes;
                    break;

                case 'governance':
                    // FALLBACK TO LEGACY GOVERNOR
                    this.state.delegation.targetAgent = 'The Governor (Legacy)';
                    const governorRes = await (governorAgent as any).generateText(this.state.request);
                    this.state.results.governor = governorRes;
                    break;

                default:
                    throw new Error("Unable to route request: Unknown intent detected.");
            }
            this.state.delegation.handoffStatus = 'completed';
        } catch (e) {
            logger.error(`Dispatch failed: ${e}`);
            this.state.delegation.handoffStatus = 'failed';
            throw e;
        }
    }

    /**
     * Node 3: Verification & Synthesis
     * Formulates the final response and records telemetry
     */
    private async synthesizeResponse() {
        logger.info(`[Quality Graph] Node: Synthesis`);

        const prompt = `
            You are the Quality Platform Agent for Helix OS.
            Synthesize a final response for the user based on the following execution trace.
            
            USER REQUEST: "${this.state.request}"
            INTENT: ${this.state.intent}
            TARGET AGENT: ${this.state.delegation.targetAgent}
            EXECUTION RESULTS: ${JSON.stringify(this.state.results)}
            
            Provide a professional summary. If an automated fix was initiated or recommended by the sub-agent, highlight that clearly.
        `;

        try {
            const response = await (defaultModel as any).call({ prompt });
            this.state.finalResponse = typeof response === 'string' ? response : response?.text || "Execution complete.";
        } catch (e) {
            this.state.finalResponse = "I have completed the requested data quality operations. Please check the 'Tasks' tab for detailed execution metrics.";
        }

        this.state.telemetry.endTime = Date.now();
    }

    /**
     * Main Graph Execution Loop
     */
    public async run(): Promise<QualityPlatformState> {
        await this.classifyIntent();
        await this.dispatchExecution();
        await this.synthesizeResponse();
        return this.state;
    }
}

/**
 * Platform Adapter for Quality Center module
 * 
 * Implements a compatible subset of the Agent interface for the unified registry.
 */
export const qualityPlatformOrchestrator = {
    name: 'Quality Agent',
    purpose: 'Orchestrates data quality monitoring, validation, anomaly detection, and reporting',
    version: '1.0.0-rc',
    getSubAgents: () => [watchmanOrchestrator, auditorOrchestrator, investigatorOrchestrator, diagnosticianAgent, governorAgent],
    generateText: async (message: string) => {
        const orchestrator = new QualityOrchestrator(message);
        const state = await orchestrator.run();
        return {
            text: state.finalResponse,
            state: state // Providing full state for telemetry/dashboard
        };
    },
    execute: async (request: string) => {
        const orchestrator = new QualityOrchestrator(request);
        return orchestrator.run();
    }
};
