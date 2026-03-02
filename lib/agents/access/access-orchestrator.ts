/**
 * Access Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { z } from 'zod';
import { generateText, tool } from 'ai';
import { defaultModel, logger, reasoningModel } from '../voltagent-config';
import { gatekeeperAgent, provisionerAgent, reviewerAgent } from './sub-agents';
import { getOntologyContextByDomain, OntologyObject, OntologyAction } from '../../semantic-registry';
import { dispatchSemanticAction } from '../../actions/semantic-actions';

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
        const ontology = getOntologyContextByDomain('Global');
        const availableActionNames = ontology.availableActions.map((a: OntologyAction) => a.type).join(', ');

        const prompt = `
            You are the Access Platform Router for Helix OS.
            Classify the intent of the following request into one of these categories:
            - request: New access request or validation. Uses ${availableActionNames}
            - provision: Granting or syncing permissions. Uses ${availableActionNames}
            - review: Access certification and audits. Uses ${availableActionNames}
            - unknown: If the intent does not match the above.
            
            REQUEST: "${this.state.request}"
            Respond with ONLY the intent name in lowercase.
        `;

        try {
            const { text } = await generateText({
                model: reasoningModel,
                prompt,
                system: "You are the Helix OS Access Router."
            });

            const rawIntent = text.toLowerCase().trim();
            this.state.intent = ['request', 'provision', 'review'].includes(rawIntent) ? rawIntent as any : 'unknown';
        } catch (e) {
            logger.warn(`Intent classification failed: ${e}`);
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
        const ontology = getOntologyContextByDomain('Global');

        const prompt = `
            You are an Ontology-Aware Access Agent for Helix OS.
            Synthesize a response for: "${this.state.request}"
            Results: ${JSON.stringify(this.state.results)}
            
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
                    ProvisionAccessRole: tool({
                        description: 'Grants or syncs permissions for a specific access role to a user.',
                        parameters: z.object({
                            roleId: z.string().describe('The Semantic Object ID of the access role'),
                            userId: z.string().describe('The Semantic Object ID of the user identity')
                        }),
                        execute: async (args: any) => {
                            logger.info(`[SEMANTIC LAYER] Provisioning access role ${args.roleId} for user ${args.userId}`);
                            return (await dispatchSemanticAction('ProvisionAccessRole', args)) as any;
                        }
                    }),
                    CertifyAccessReview: tool({
                        description: 'Completes an access certification audit for a user identity.',
                        parameters: z.object({
                            userId: z.string().describe('The Semantic Object ID of the user identity')
                        }),
                        execute: async (args: any) => {
                            logger.info(`[SEMANTIC LAYER] Certifying access review for user ${args.userId}`);
                            return (await dispatchSemanticAction('CertifyAccessReview', args)) as any;
                        }
                    })
                }
            });

            if (toolCalls && toolCalls.length > 0) {
                this.state.finalResponse = `Executed semantic actions: ${toolCalls.map(t => t.toolName).join(', ')}. ${text}`;
                this.state.results.semanticActions = toolCalls;
            } else {
                this.state.finalResponse = text || "Access evaluation complete.";
            }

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
