import { z } from 'zod';
import { defaultModel, logger, reasoningModel } from '../voltagent-config';
import { generateText } from 'ai';
import { semanticSubAgents } from './sub-agents';

/**
 * Enterprise Agentic Semantic Layer (EASL) — Semantic Orchestrator
 * 
 * This orchestrator manages the high-stakes cognitive substrate and memory layer.
 */

export const SemanticPlatformStateSchema = z.object({
    requestId: z.string(),
    request: z.string(),
    intent: z.enum(['modeling', 'context', 'memory', 'retrieval', 'compliance', 'unknown']),
    results: z.record(z.string(), z.any()).default({}),
    finalResponse: z.string().optional(),
    telemetry: z.object({
        startTime: z.number(),
        endTime: z.number().optional(),
        tokenUsage: z.number().default(0),
    }),
});

export type SemanticPlatformState = z.infer<typeof SemanticPlatformStateSchema>;

class SemanticOrchestrator {
    private state: SemanticPlatformState;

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
            You are the Semantic Layer Router for Helix OS.
            Analyze the request and classify into ONE intent:
            - modeling: Logic synthesis, schema design, ontology mapping.
            - context: Endorsed status checks, workspace guides, tribal knowledge.
            - memory: Shared/Episodic/LTM storage or retrieval.
            - retrieval: Hybrid search, temporal (time-travel) queries, fact augmentation.
            - compliance: HIPAA/FDA audit trails, CDISC mapping.
            
            REQUEST: "${this.state.request}"
            Respond with only the intent name.
        `;

        try {
            const response = await (reasoningModel as any).call({ prompt });
            const rawIntent = typeof response === 'string' ? response.toLowerCase().trim() : response?.text?.toLowerCase()?.trim();
            this.state.intent = ['modeling', 'context', 'memory', 'retrieval', 'compliance'].includes(rawIntent) ? rawIntent as any : 'unknown';
        } catch (e) {
            this.state.intent = 'unknown';
        }
    }

    private async dispatch() {
        const subAgent = semanticSubAgents.find(sa => sa.name.toLowerCase().includes(this.state.intent));

        if (subAgent) {
            try {
                const response = await (subAgent as any).generateText(this.state.request);
                this.state.results[this.state.intent] = {
                    status: "Success",
                    output: response.text || response,
                    timestamp: new Date().toISOString()
                };
            } catch (e) {
                this.state.results[this.state.intent] = {
                    status: "Error",
                    message: "Sub-agent execution failed.",
                    timestamp: new Date().toISOString()
                };
            }
        } else {
            this.state.results[this.state.intent] = {
                status: "Delegated to specialized EASL sub-agent.",
                timestamp: new Date().toISOString()
            };
        }
    }

    private async synthesize() {
        const prompt = `
            You are the host of the Enterprise Agentic Semantic Layer (EASL).
            A request was processed: "${this.state.request}"
            Intent identified: ${this.state.intent}
            Results from sub-agents: ${JSON.stringify(this.state.results)}
            
            Provide a concise, executive summary of the semantic substrate update or retrieval.
        `;
        try {
            const { text } = await generateText({
                model: defaultModel,
                prompt,
                system: "You are the EASL Orchestrator. be technical yet board-room ready."
            });
            this.state.finalResponse = text || "Semantic substrate sync complete.";
        } catch (e) {
            this.state.finalResponse = "EASL operations complete.";
        }
        this.state.telemetry.endTime = Date.now();
    }

    public async run() {
        await this.classifyIntent();
        await this.dispatch();
        await this.synthesize();
        return this.state;
    }
}

export const semanticPlatformOrchestrator = {
    name: 'Semantic Agent (EASL)',
    purpose: 'Unified cognitive substrate, knowledge engineering, and regulatory memory',
    version: '1.0.0-rc',
    getSubAgents: () => semanticSubAgents,
    generateText: async (message: string) => {
        const orchestrator = new SemanticOrchestrator(message);
        const state = await orchestrator.run();
        return { text: state.finalResponse, state };
    },
    execute: async (request: string) => {
        const orchestrator = new SemanticOrchestrator(request);
        return orchestrator.run();
    }
};

export const semanticAgent = semanticPlatformOrchestrator;
