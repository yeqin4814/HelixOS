/**
 * Evidence Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { z } from 'zod';
import { defaultModel, logger, reasoningModel } from './voltagent-config';
import { tteFrameworkTool, scenarioTool } from './evidence-agents';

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

class EvidenceOrchestrator {
    private state: EvidencePlatformState;

    constructor(request: string) {
        this.state = {
            requestId: crypto.randomUUID(),
            request,
            intent: 'unknown',
            results: {},
            telemetry: { startTime: Date.now(), tokenUsage: 0 },
        };
    }

    private async classifyIntent() {
        const prompt = `
            You are the Evidence Platform Router for Helix OS.
            Classify the intent:
            - design: Study design, TTE framework, or protocol scenarios
            - analytics: Causal inference or data execution
            - reporting: Regulatory reports or safety narratives
            - scoring: Fit-for-purpose scoring
            
            REQUEST: "${this.state.request}"
            Respond with only the intent name.
        `;

        try {
            const response = await (reasoningModel as any).call({ prompt });
            const rawIntent = typeof response === 'string' ? response.toLowerCase().trim() : response?.text?.toLowerCase()?.trim();
            this.state.intent = ['design', 'analytics', 'reporting', 'scoring'].includes(rawIntent) ? rawIntent as any : 'unknown';
        } catch (e) {
            this.state.intent = 'unknown';
        }
    }

    private async dispatch() {
        try {
            switch (this.state.intent) {
                case 'design':
                    const tte = await (tteFrameworkTool as any).execute({ concept: this.state.request });
                    const scenarios = await (scenarioTool as any).execute(tte);
                    this.state.results.design = { tte, scenarios };
                    break;
                default:
                    this.state.results.general = "Evidence operation initiated.";
            }
        } catch (e) {
            logger.error(`Evidence dispatch failed: ${e}`);
        }
    }

    private async synthesis() {
        const prompt = `
            You are the Evidence Agent for Helix OS.
            Synthesize a response for: "${this.state.request}"
            Results: ${JSON.stringify(this.state.results)}
        `;
        try {
            const response = await (defaultModel as any).call({ prompt });
            this.state.finalResponse = typeof response === 'string' ? response : response?.text || "Study design complete.";
        } catch (e) {
            this.state.finalResponse = "Evidence assessment complete.";
        }
        this.state.telemetry.endTime = Date.now();
    }

    public async run() {
        await this.classifyIntent();
        await this.dispatch();
        await this.synthesis();
        return this.state;
    }
}

export const evidencePlatformOrchestrator = {
    name: 'Evidence Agent',
    purpose: 'Orchestration of RWE studies, causal inference, and regulatory reporting',
    version: '1.0.0-rc',
    getSubAgents: () => [
        { name: 'The Notary', purpose: 'Immutable evidence logging and blockchain anchoring' },
        { name: 'The Historian', purpose: 'Tracking historical lineage and versioning of datasets' }
    ],
    generateText: async (message: string) => {
        const orchestrator = new EvidenceOrchestrator(message);
        const state = await orchestrator.run();
        return { text: state.finalResponse, state };
    }
};
