/**
 * KPI Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { z } from 'zod';
import { generateText, tool } from 'ai';
import { defaultModel, logger, reasoningModel } from '../voltagent-config';
import { metricsQueryTool } from './kpi-platform-agent';
import { calculatorAgent, forecasterAgent, alerterAgent } from './sub-agents';
import { getOntologyContextByDomain, OntologyObject, OntologyAction } from '../../semantic-registry';
import { dispatchSemanticAction } from '../../actions/semantic-actions';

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
        const ontology = getOntologyContextByDomain('Global');
        const availableActionNames = ontology.availableActions.map((a: OntologyAction) => a.type).join(', ');

        const prompt = `
            You are the KPI Platform Router for Helix OS.
            Classify the intent:
            - query: Fetching historical metrics or status. Uses ${availableActionNames}
            - forecast: Predicting future trends. Uses ${availableActionNames}
            - alert: Managing thresholds or anomalies. Uses ${availableActionNames}
            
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
        const ontology = getOntologyContextByDomain('Global');

        const prompt = `
            You are an Ontology-Aware KPI Agent for Helix OS.
            Synthesize a response for: "${this.state.request}"
            Results: ${JSON.stringify(this.state.results)}
            
            Mention if 'The Calculator', 'The Forecaster', or 'The Alerter' was used.

            # Ontology Action Framework Constraints
            You may optionally propose or automate analytical actions that exist in this bound registry if needed:
            Objects: ${JSON.stringify(ontology.availableObjects.map((o: OntologyObject) => o.type))}
            Actions: ${JSON.stringify(ontology.availableActions.map((a: OntologyAction) => a.type))}
        `;
        try {
            const { text, toolCalls } = await generateText({
                model: defaultModel,
                prompt,
                tools: {
                    QueryGovernanceMetric: tool({
                        description: 'Fetches historical or current status for a governance metric.',
                        parameters: z.object({
                            metricId: z.string().describe('The Semantic Object ID of the governance metric')
                        }),
                        execute: async (args: { metricId: string }) => {
                            logger.info(`[SEMANTIC LAYER] Querying governance metric ${args.metricId}`);
                            return (await dispatchSemanticAction('QueryGovernanceMetric', args)) as any;
                        }
                    }),
                    ForecastMetricTrend: tool({
                        description: 'Predicts future trends for a governance metric based on historical vectors.',
                        parameters: z.object({
                            metricId: z.string().describe('The Semantic Object ID of the governance metric')
                        }),
                        execute: async (args: { metricId: string }) => {
                            logger.info(`[SEMANTIC LAYER] Forecasting metric trend for ${args.metricId}`);
                            return (await dispatchSemanticAction('ForecastMetricTrend', args)) as any;
                        }
                    }),
                    ConfigureMetricAlert: tool({
                        description: 'Configures anomalies and threshold bounds for a governance metric.',
                        parameters: z.object({
                            metricId: z.string().describe('The Semantic Object ID of the governance metric'),
                            threshold: z.number().describe('The threshold value for the alert')
                        }),
                        execute: async (args: { metricId: string; threshold: number }) => {
                            logger.info(`[SEMANTIC LAYER] Configuring alert for metric ${args.metricId} at threshold ${args.threshold}`);
                            return (await dispatchSemanticAction('ConfigureMetricAlert', args)) as any;
                        }
                    })
                }
            });

            if (toolCalls && toolCalls.length > 0) {
                this.state.finalResponse = `Executed semantic actions: ${toolCalls.map(t => t.toolName).join(', ')}. ${text}`;
                this.state.results.semanticActions = toolCalls;
            } else {
                this.state.finalResponse = text || "KPI analysis complete.";
            }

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
