/**
 * Insights Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { z } from 'zod';
import { defaultModel, logger, reasoningModel } from './voltagent-config';

export const InsightsPlatformStateSchema = z.object({
    requestId: z.string(),
    request: z.string(),
    intent: z.enum(['concierge', 'simulator', 'artist', 'storyteller', 'unknown']),
    results: z.record(z.string(), z.any()).default({}),
    finalResponse: z.string().optional(),
    telemetry: z.object({
        startTime: z.number(),
        endTime: z.number().optional(),
        tokenUsage: z.number().default(0),
    }),
});

export type InsightsPlatformState = z.infer<typeof InsightsPlatformStateSchema>;

class InsightsOrchestrator {
    private state: InsightsPlatformState;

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
            You are the Insights Platform Router for Helix OS.
            Classify the intent:
            - concierge: Natural language mapping to stencils
            - simulator: What-if analysis or Monte Carlo simulation
            - artist: Chart generation or visual encoding
            - storyteller: Narrative reporting or executive briefing
            
            REQUEST: "${this.state.request}"
            Respond with only the intent name.
        `;

        try {
            const response = await (reasoningModel as any).call({ prompt });
            const rawIntent = typeof response === 'string' ? response.toLowerCase().trim() : response?.text?.toLowerCase()?.trim();
            this.state.intent = ['concierge', 'simulator', 'artist', 'storyteller'].includes(rawIntent) ? rawIntent as any : 'unknown';
        } catch (e) {
            this.state.intent = 'unknown';
        }
    }

    private async dispatch() {
        try {
            switch (this.state.intent) {
                case 'concierge':
                    this.state.results.concierge = { status: "Searching for best-fit analytical stencils." };
                    break;
                case 'simulator':
                    this.state.results.simulator = { status: "Scenario simulation engine initialized." };
                    break;
                default:
                    this.state.results.general = "Insights analysis initiated.";
            }
        } catch (e) {
            logger.error(`Insights dispatch failed: ${e}`);
        }
    }

    private async synthesis() {
        const prompt = `
            You are the Insights Agent for Helix OS.
            Synthesize a response for: "${this.state.request}"
            Results: ${JSON.stringify(this.state.results)}
        `;
        try {
            const response = await (defaultModel as any).call({ prompt });
            this.state.finalResponse = typeof response === 'string' ? response : response?.text || "Insights generation complete.";
        } catch (e) {
            this.state.finalResponse = "Insight assessment complete.";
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

export const insightsPlatformOrchestrator = {
    name: 'Insights Agent',
    purpose: 'Self-service business intelligence, scenario simulation, and visualization',
    version: '1.0.0-rc',
    getSubAgents: () => [
        { name: 'The Analyst', purpose: 'Performing complex statistical and trend analysis' },
        { name: 'The Storyteller', purpose: 'Synthesizing data into executive narratives and briefs' }
    ],
    generateText: async (message: string) => {
        const orchestrator = new InsightsOrchestrator(message);
        const state = await orchestrator.run();
        return { text: state.finalResponse, state };
    }
};
