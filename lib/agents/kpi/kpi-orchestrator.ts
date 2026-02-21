/**
 * KPI Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { z } from 'zod';
import { defaultModel, logger, reasoningModel } from '../voltagent-config';
import { metricsQueryTool } from './kpi-platform-agent';

export const KPIPlatformStateSchema = z.object({
    requestId: z.string(),
    request: z.string(),
    intent: z.enum(['query', 'forecast', 'alert', 'unknown']),
    results: z.record(z.string(), z.any()).default({}),
    finalResponse: z.string().optional(),
    telemetry: z.object({
        startTime: z.number(),
        endTime: z.number().optional(),
        tokenUsage: z.number().default(0),
    }),
});

export type KPIPlatformState = z.infer<typeof KPIPlatformStateSchema>;

import { calculatorAgent, forecasterAgent, alerterAgent } from './sub-agents';

class KPIOrchestrator {
    private state: KPIPlatformState;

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
            You are the KPI Platform Router for Helix OS.
            Classify the intent:
            - query: Fetching historical metrics or status
            - forecast: Predicting future trends
            - alert: Managing thresholds or anomalies
            
            REQUEST: "${this.state.request}"
            Respond with only the intent name.
        `;

        try {
            const response = await (reasoningModel as any).call({ prompt });
            const rawIntent = typeof response === 'string' ? response.toLowerCase().trim() : response?.text?.toLowerCase()?.trim();
            this.state.intent = ['query', 'forecast', 'alert'].includes(rawIntent) ? rawIntent as any : 'unknown';
        } catch (e) {
            this.state.intent = 'unknown';
        }
    }

    private async dispatch() {
        try {
            switch (this.state.intent) {
                case 'query':
                    const calcResult = await calculatorAgent.generateText(this.state.request);
                    this.state.results.calculator = calcResult.state;
                    break;
                case 'forecast':
                    const forecastResult = await forecasterAgent.generateText(this.state.request);
                    this.state.results.forecaster = forecastResult.state;
                    break;
                case 'alert':
                    const alerterResult = await alerterAgent.generateText(this.state.request);
                    this.state.results.alerter = alerterResult.state;
                    break;
                default:
                    this.state.results.general = "KPI computation initiated.";
            }
        } catch (e) {
            logger.error(`KPI dispatch failed: ${e}`);
        }
    }

    private async synthesis() {
        const prompt = `
            You are the KPI Agent for Helix OS.
            Synthesize a response for: "${this.state.request}"
            Results: ${JSON.stringify(this.state.results)}
            
            Mention if 'The Calculator', 'The Forecaster', or 'The Alerter' was used.
        `;
        try {
            const response = await (defaultModel as any).call({ prompt });
            this.state.finalResponse = typeof response === 'string' ? response : response?.text || "KPI analysis complete.";
        } catch (e) {
            this.state.finalResponse = "Metrics assessment complete.";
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

export const kpiPlatformOrchestrator = {
    name: 'KPI Agent',
    purpose: 'Tracks governance metrics, generates reports, and provides insights',
    version: '1.0.0-rc',
    getSubAgents: () => [calculatorAgent, forecasterAgent, alerterAgent],
    generateText: async (message: string) => {
        const orchestrator = new KPIOrchestrator(message);
        const state = await orchestrator.run();
        return { text: state.finalResponse, state };
    }
};
