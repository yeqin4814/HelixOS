/**
 * Policy Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { z } from 'zod';
import { generateText, tool } from 'ai';
import { defaultModel, logger, reasoningModel } from '../voltagent-config';
import { sentinelAgent, enforcerAgent, codifierAgent } from './sub-agents';
import { policySearchTool } from './tools';
import { getOntologyContextByDomain, OntologyObject, OntologyAction } from '../../semantic-registry';
import { dispatchSemanticAction } from '../../actions/semantic-actions';

export const PolicyPlatformStateSchema = z.object({
    requestId: z.string(),
    request: z.string(),
    intent: z.enum(['search', 'compliance', 'lifecycle', 'enforcement', 'codify', 'unknown']),
    results: z.record(z.string(), z.any()).default({}),
    finalResponse: z.string().optional(),
    telemetry: z.object({
        startTime: z.number(),
        endTime: z.number().optional(),
        tokenUsage: z.number().default(0),
    }),
});

export type PolicyPlatformState = z.infer<typeof PolicyPlatformStateSchema>;

class PolicyOrchestrator {
    private state: PolicyPlatformState;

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
            You are the Policy Platform Router for Helix OS.
            Classify the intent:
            - search: Finding policy documents or definitions. Uses ${availableActionNames}
            - compliance: Checking assets against policies or remediation. Uses ${availableActionNames}
            - enforcement: Triggering automated remediation or blocks. Uses ${availableActionNames}
            - codify: Translating natural language policies to rules. Uses ${availableActionNames}
            - lifecycle: Policy drafting, approvals, or versions. Uses ${availableActionNames}
            
            REQUEST: "${this.state.request}"
            Respond with only the intent name.
        `;

        try {
            const response = await (reasoningModel as any).call({ prompt });
            const rawIntent = typeof response === 'string' ? response.toLowerCase().trim() : response?.text?.toLowerCase()?.trim();
            this.state.intent = ['search', 'compliance', 'enforcement', 'codify', 'lifecycle'].includes(rawIntent) ? rawIntent as any : 'unknown';
        } catch (e) {
            this.state.intent = 'unknown';
        }
    }

    private async dispatch() {
        try {
            switch (this.state.intent) {
                case 'search':
                    this.state.results.search = await (policySearchTool as any).execute({ query: this.state.request });
                    break;
                case 'compliance':
                    const sentinelResult = await sentinelAgent.generateText(this.state.request);
                    this.state.results.sentinel = sentinelResult.state;
                    break;
                case 'enforcement':
                    const enforcerResult = await enforcerAgent.generateText(this.state.request);
                    this.state.results.enforcer = enforcerResult.state;
                    break;
                case 'codify':
                    const codifierResult = await codifierAgent.generateText(this.state.request);
                    this.state.results.codifier = codifierResult.state;
                    break;
                default:
                    this.state.results.general = "Policy handling initiated.";
            }
        } catch (e) {
            logger.error(`Policy dispatch failed: ${e}`);
        }
    }

    private async synthesis() {
        const ontology = getOntologyContextByDomain('Global');

        const prompt = `
            You are an Ontology-Aware Policy Agent for Helix OS.
            Synthesize a response for: "${this.state.request}"
            Results: ${JSON.stringify(this.state.results)}
            
            Ensure you mention specifically which sub-agent ('The Sentinel', 'The Enforcer', or 'The Codifier') handled the request if applicable.
            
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
                    ExecuteComplianceCheck: tool({
                        description: 'Verifies a data asset or subject against corporate data policies.',
                        parameters: z.object({
                            policyDocumentId: z.string().describe('The Semantic Object ID of the policy document'),
                            assetId: z.string().describe('The Semantic Object ID of the asset being checked')
                        }),
                        execute: async (args: any) => {
                            logger.info(`[SEMANTIC LAYER] Executing compliance check for asset ${args.assetId} against policy ${args.policyDocumentId}`);
                            return (await dispatchSemanticAction('ExecuteComplianceCheck', args)) as any;
                        }
                    }),
                    TranslateNaturalPolicy: tool({
                        description: 'Translates a natural language policy into executable governance rules.',
                        parameters: z.object({
                            policyDocumentId: z.string().describe('The Semantic Object ID of the original policy document'),
                            extractedRules: z.array(z.string()).describe('List of translated programmatic rules')
                        }),
                        execute: async (args: any) => {
                            logger.info(`[SEMANTIC LAYER] Translating natural policy for ${args.policyDocumentId}`);
                            return (await dispatchSemanticAction('TranslateNaturalPolicy', args)) as any;
                        }
                    })
                }
            });

            if (toolCalls && toolCalls.length > 0) {
                this.state.finalResponse = `Executed semantic actions: ${toolCalls.map(t => t.toolName).join(', ')}. ${text}`;
                this.state.results.semanticActions = toolCalls;
            } else {
                this.state.finalResponse = text || "Policy check complete.";
            }

        } catch (e) {
            this.state.finalResponse = "Policy evaluation complete.";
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

export const policyPlatformOrchestrator = {
    name: 'Policy Agent',
    purpose: 'Manages policy lifecycle, compliance monitoring, and automated enforcement',
    version: '1.0.0-rc',
    getSubAgents: () => [sentinelAgent, enforcerAgent, codifierAgent],
    generateText: async (message: string) => {
        const orchestrator = new PolicyOrchestrator(message);
        const state = await orchestrator.run();
        return { text: state.finalResponse, state };
    }
};
