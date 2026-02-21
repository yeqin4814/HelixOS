/**
 * Access Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { z } from 'zod';
import { defaultModel, logger, reasoningModel } from '../voltagent-config';
import { gatekeeperAgent, provisionerAgent, reviewerAgent } from './sub-agents';

export const AccessPlatformStateSchema = z.object({
    requestId: z.string(),
    request: z.string(),
    intent: z.enum(['request', 'provision', 'review', 'unknown']),
    results: z.record(z.string(), z.any()).default({}),
    finalResponse: z.string().optional(),
    telemetry: z.object({
        startTime: z.number(),
        endTime: z.number().optional(),
        tokenUsage: z.number().default(0),
    }),
});

export type AccessPlatformState = z.infer<typeof AccessPlatformStateSchema>;

class AccessOrchestrator {
    private state: AccessPlatformState;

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
            You are the Access Platform Router for Helix OS.
            Classify the intent:
            - request: New access request or validation
            - provision: Granting or syncing permissions
            - review: Access certification and audits
            
            REQUEST: "${this.state.request}"
            Respond with only the intent name.
        `;

        try {
            const response = await (reasoningModel as any).call({ prompt });
            const rawIntent = typeof response === 'string' ? response.toLowerCase().trim() : response?.text?.toLowerCase()?.trim();
            this.state.intent = ['request', 'provision', 'review'].includes(rawIntent) ? rawIntent as any : 'unknown';
        } catch (e) {
            this.state.intent = 'unknown';
        }
    }

    private async dispatch() {
        try {
            switch (this.state.intent) {
                case 'request':
                    this.state.results.gatekeeper = await (gatekeeperAgent as any).generateText(this.state.request);
                    break;
                case 'provision':
                    this.state.results.provisioner = await (provisionerAgent as any).generateText(this.state.request);
                    break;
                case 'review':
                    this.state.results.reviewer = await (reviewerAgent as any).generateText(this.state.request);
                    break;
                default:
                    this.state.results.general = "Access request evaluation initiated.";
            }
        } catch (e) {
            logger.error(`Access dispatch failed: ${e}`);
        }
    }

    private async synthesis() {
        const prompt = `
            You are the Access Agent for Helix OS.
            Synthesize a response for: "${this.state.request}"
            Results: ${JSON.stringify(this.state.results)}
        `;
        try {
            const response = await (defaultModel as any).call({ prompt });
            this.state.finalResponse = typeof response === 'string' ? response : response?.text || "Access evaluation complete.";
        } catch (e) {
            this.state.finalResponse = "Access assessment complete.";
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

export const accessPlatformOrchestrator = {
    name: 'Access Agent',
    purpose: 'Handles identity and access management across data assets',
    version: '1.0.0-rc',
    getSubAgents: () => [gatekeeperAgent, provisionerAgent, reviewerAgent],
    generateText: async (message: string) => {
        const orchestrator = new AccessOrchestrator(message);
        const state = await orchestrator.run();
        return { text: state.finalResponse, state };
    }
};
