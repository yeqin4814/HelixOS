/**
 * Insights Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { z } from 'zod';
import { generateText, tool, LanguageModel } from 'ai';
import { defaultModel, logger, reasoningModel } from './voltagent-config';
import { invokeModelPrompt } from './model-invoke';
import { getOntologyContextByDomain, OntologyAction, OntologyObject } from '../semantic-registry';
import {
    createAgentPipeline,
    createRunContext,
    runMiddlewareStage,
    isBlocked,
    getBlockReason,
    type AgentRunContext,
} from './agent-middleware';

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

interface IntentStrategy {
    execute(state: InsightsPlatformState): Promise<void>;
}

const conciergeStrategy: IntentStrategy = {
    execute: async (state) => {
        state.results.concierge = { status: "Searching for best-fit analytical stencils." };
    }
};

const simulatorStrategy: IntentStrategy = {
    execute: async (state) => {
        state.results.simulator = { status: "Scenario simulation engine initialized." };
    }
};

const generalStrategy: IntentStrategy = {
    execute: async (state) => {
        state.results.general = "Insights analysis initiated.";
    }
};

const intentStrategies: Record<string, IntentStrategy> = {
    'concierge': conciergeStrategy,
    'simulator': simulatorStrategy,
    'artist': generalStrategy,
    'storyteller': generalStrategy,
    'unknown': generalStrategy
};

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
        // Fetch semantic rules to bound the agent
        const ontology = getOntologyContextByDomain('Global');
        const availableActionNames = ontology.availableActions.map((a: OntologyAction) => a.type).join(', ');

        const prompt = `
            You are the Ontology-Aware Insights Platform Router for Helix OS.
            Classify the intent:
            - concierge: Map natural language to semantic actions (e.g., ${availableActionNames})
            - simulator: What-if analysis or Monte Carlo simulation
            - artist: Chart generation or visual encoding
            - storyteller: Narrative reporting or executive briefing
            
            REQUEST: "${this.state.request}"
            Respond with only the intent name.
        `;

        try {
            const response = await invokeModelPrompt(reasoningModel, prompt);
            const rawIntent = response.toLowerCase().trim();
            this.state.intent = ['concierge', 'simulator', 'artist', 'storyteller'].includes(rawIntent) ? rawIntent as any : 'unknown';
        } catch (e) {
            this.state.intent = 'unknown';
        }
    }

    private async dispatch() {
        try {
            const strategy = intentStrategies[this.state.intent] || generalStrategy;
            await strategy.execute(this.state);
        } catch (e) {
            logger.error(`Insights dispatch failed: ${e}`);
        }
    }

    private async synthesis() {
        const ontology = getOntologyContextByDomain('Global');

        const prompt = `
            You are an Ontology-Aware Agent for Helix OS.
            Synthesize a response for: "${this.state.request}"
            
            # Ontology Action Framework Constraints
            You may only propose analytical actions that exist in this bound registry:
            Objects: ${JSON.stringify(ontology.availableObjects.map((o: OntologyObject) => o.type))}
            Actions: ${JSON.stringify(ontology.availableActions.map((a: OntologyAction) => a.type))}
            
            Results: ${JSON.stringify(this.state.results)}
        `;
        try {
            const { text, toolCalls } = await generateText({
                model: defaultModel,
                prompt,
                tools: {
                    ExecuteAnalyticalStencil: tool({
                        description: 'Runs a formally defined business stencil against a bound object in the Semantic Registry.',
                        parameters: z.object({
                            stencilId: z.string().describe('The ID of the stencil to execute, e.g., patient-journey-dropoff'),
                            boundObjectId: z.string().describe('The primary Semantic Object being analyzed, e.g., obj-101 for PatientCohort')
                        }),
                        execute: async ({ stencilId, boundObjectId }) => {
                            logger.info(`[SEMANTIC LAYER] Executing stencil ${stencilId} against object ${boundObjectId}`);
                            return { success: true, message: `Successfully executed analytical protocol ${stencilId} on semantic entity ${boundObjectId}.` };
                        }
                    }),
                    DispatchFieldAlert: tool({
                        description: 'Sends a targeted notification to a commercial or medical field team regarding an HCP.',
                        parameters: z.object({
                            hcpId: z.string().describe('The Semantic Object ID of the HCP, e.g., obj-201'),
                            message: z.string().describe('The medical or commercial alert message to deliver')
                        }),
                        execute: async ({ hcpId, message }) => {
                            logger.info(`[SEMANTIC LAYER] Dispatching alert to HCP ${hcpId}: ${message}`);
                            return { success: true, message: `Alert dispatched successfully to object ${hcpId}.` };
                        }
                    })
                }
            });

            if (toolCalls && toolCalls.length > 0) {
                this.state.finalResponse = `Executed semantic actions: ${toolCalls.map(t => t.toolName).join(', ')}. ${text}`;
                this.state.results.semanticActions = toolCalls;
            } else {
                this.state.finalResponse = text || "Insights generation complete.";
            }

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

const middlewarePipeline = createAgentPipeline();

export const insightsPlatformOrchestrator = {
    name: 'Insights Agent',
    purpose: 'Self-service business intelligence, scenario simulation, and visualization',
    version: '1.1.0',
    getSubAgents: () => [
        { name: 'The Analyst', purpose: 'Performing complex statistical and trend analysis' },
        { name: 'The Storyteller', purpose: 'Synthesizing data into executive narratives and briefs' }
    ],
    generateText: async (message: string) => {
        const ctx = createRunContext('insights-agent', 'Insights Agent', message);

        await runMiddlewareStage('beforeRun', middlewarePipeline, ctx);

        if (isBlocked(ctx)) {
            return {
                text: getBlockReason(ctx) || 'Request blocked by guardrails.',
                state: { finalResponse: getBlockReason(ctx), telemetry: { startTime: ctx.startTime, endTime: Date.now(), tokenUsage: 0 } },
                traces: ctx.traces,
                governance: ctx.governance,
            };
        }

        const orchestrator = new InsightsOrchestrator(message);

        await (orchestrator as any).classifyIntent();
        ctx.intent = (orchestrator as any).state.intent;
        await runMiddlewareStage('afterClassify', middlewarePipeline, ctx);

        await (orchestrator as any).dispatch();
        ctx.results = (orchestrator as any).state.results;
        await runMiddlewareStage('afterDispatch', middlewarePipeline, ctx);

        if (ctx.governance?.requiresApproval) {
            return {
                text: 'This action requires governance approval before proceeding.',
                state: (orchestrator as any).state,
                traces: ctx.traces,
                governance: ctx.governance,
            };
        }

        await runMiddlewareStage('beforeSynthesis', middlewarePipeline, ctx);
        await (orchestrator as any).synthesis();
        const state = (orchestrator as any).state;

        await runMiddlewareStage('afterRun', middlewarePipeline, ctx);

        return {
            text: state.finalResponse,
            state,
            traces: ctx.traces,
            governance: ctx.governance,
        };
    }
};

