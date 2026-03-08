/**
 * Evidence Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { z } from 'zod';
import { generateText, tool } from 'ai';
import { defaultModel, logger, reasoningModel } from './voltagent-config';
import { tteFrameworkTool, scenarioTool } from './evidence-agents';
import { getOntologyContextByDomain, OntologyObject, OntologyAction } from '../semantic-registry';
import { dispatchSemanticAction } from '../actions/semantic-actions';
import {
    createAgentPipeline,
    createRunContext,
    runMiddlewareStage,
    isBlocked,
    getBlockReason,
    type AgentRunContext,
} from './agent-middleware';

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
        const ontology = getOntologyContextByDomain('Global');
        const availableActionNames = ontology.availableActions.map((a: OntologyAction) => a.type).join(', ');

        const prompt = `
            You are the Evidence Platform Router for Helix OS.
            Classify the intent:
            - design: Study design, TTE framework, or protocol scenarios. Uses ${availableActionNames}
            - analytics: Causal inference or data execution. Uses ${availableActionNames}
            - reporting: Regulatory reports or safety narratives. Uses ${availableActionNames}
            - scoring: Fit-for-purpose scoring. Uses ${availableActionNames}
            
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
        const ontology = getOntologyContextByDomain('Global');

        const prompt = `
            You are an Ontology-Aware Evidence Agent for Helix OS.
            Synthesize a response for: "${this.state.request}"
            Results: ${JSON.stringify(this.state.results)}
            
            # Ontology Action Framework Constraints
            You may optionally propose or automate analytical actions that exist in this bound registry if needed:
            Objects: ${JSON.stringify(ontology.availableObjects.map((o: OntologyObject) => o.type))}
            Actions: ${JSON.stringify(ontology.availableActions.map((a: OntologyAction) => a.type))}
        `;
        try {
            const { text, toolCalls } = await generateText({
                model: reasoningModel,
                prompt,
                tools: {
                    RunScenarioSimulation: tool({
                        description: 'Executes a multi-arm scenario simulation on a synthetic or RWE cohort.',
                        parameters: z.object({
                            cohortId: z.string().describe('The Semantic Object ID of the simulation cohort'),
                            parameters: z.record(z.string(), z.any()).describe('Simulation configuration parameters')
                        }),
                        execute: async (args: any) => {
                            logger.info(`[SEMANTIC LAYER] Running simulation scenario for cohort ${args.cohortId}`);
                            return (await dispatchSemanticAction('RunScenarioSimulation', args)) as any;
                        }
                    }),
                    GenerateSafetyNarrative: tool({
                        description: 'Generates a regulatory-compliant safety narrative for a study protocol.',
                        parameters: z.object({
                            protocolId: z.string().describe('The Semantic Object ID of the study protocol')
                        }),
                        execute: async (args: any) => {
                            logger.info(`[SEMANTIC LAYER] Generating safety narrative for protocol ${args.protocolId}`);
                            return (await dispatchSemanticAction('GenerateSafetyNarrative', args)) as any;
                        }
                    })
                }
            });

            if (toolCalls && toolCalls.length > 0) {
                this.state.finalResponse = `Executed semantic actions: ${toolCalls.map(t => t.toolName).join(', ')}. ${text}`;
                this.state.results.semanticActions = toolCalls;
            } else {
                this.state.finalResponse = text || "Study design complete.";
            }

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

const middlewarePipeline = createAgentPipeline();

export const evidencePlatformOrchestrator = {
    name: 'Evidence Agent',
    purpose: 'Orchestration of RWE studies, causal inference, and regulatory reporting',
    version: '1.1.0',
    getSubAgents: () => [
        { name: 'The Researcher', purpose: 'TTE framework definition and causal architecture' },
        { name: 'The Scenario Architect', purpose: 'Protocol scenario generation and scoring' },
        { name: 'The Feasibility Analyst', purpose: 'SPIFD-based data source and cohort evaluation' },
        { name: 'The Medical Writer', purpose: 'Regulatory-grade clinical narrative generation' },
        { name: 'The Integrity Auditor', purpose: 'Part 11 compliance and immutable audit trails' }
    ],
    generateText: async (message: string) => {
        // Create middleware context
        const ctx = createRunContext('evidence-agent', 'Evidence Agent', message);

        // Pre-run guardrails & trace init
        await runMiddlewareStage('beforeRun', middlewarePipeline, ctx);

        if (isBlocked(ctx)) {
            return {
                text: getBlockReason(ctx) || 'Request blocked by guardrails.',
                state: { finalResponse: getBlockReason(ctx), telemetry: { startTime: ctx.startTime, endTime: Date.now(), tokenUsage: 0 } },
                traces: ctx.traces,
                governance: ctx.governance,
            };
        }

        const orchestrator = new EvidenceOrchestrator(message);

        // Classify
        await (orchestrator as any).classifyIntent();
        ctx.intent = (orchestrator as any).state.intent;
        await runMiddlewareStage('afterClassify', middlewarePipeline, ctx);

        // Dispatch
        await (orchestrator as any).dispatch();
        ctx.results = (orchestrator as any).state.results;
        await runMiddlewareStage('afterDispatch', middlewarePipeline, ctx);

        // Check governance gate
        if (ctx.governance?.requiresApproval) {
            return {
                text: 'This action requires governance approval before proceeding.',
                state: (orchestrator as any).state,
                traces: ctx.traces,
                governance: ctx.governance,
            };
        }

        // Synthesis
        await runMiddlewareStage('beforeSynthesis', middlewarePipeline, ctx);
        await (orchestrator as any).synthesis();
        const state = (orchestrator as any).state;

        // Post-run
        await runMiddlewareStage('afterRun', middlewarePipeline, ctx);

        return {
            text: state.finalResponse,
            state,
            traces: ctx.traces,
            governance: ctx.governance,
        };
    }
};

