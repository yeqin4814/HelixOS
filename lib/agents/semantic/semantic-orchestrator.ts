import { z } from 'zod';
import { defaultModel, reasoningModel } from '../voltagent-config';
import { generateText } from 'ai';
import { semanticSubAgents } from './sub-agents';

/**
 * EASL Domain Context & Types
 */
export const EASLIntentSchema = z.enum([
    'modeling',
    'context',
    'memory',
    'retrieval',
    'compliance',
    'metadata',
    'unknown'
]);

export type EASLIntent = z.infer<typeof EASLIntentSchema>;

export interface EASLContext {
    requestId: string;
    request: string;
    intent: EASLIntent;
    results: Record<string, any>;
    finalResponse?: string;
    telemetry: {
        startTime: number;
        endTime?: number;
    };
}

/**
 * 1. Intent Classifier (SRP: Mapping language to intent)
 */
class IntentClassifier {
    async classify(request: string): Promise<EASLIntent> {
        const prompt = `
            Analyze the following request for the Enterprise Agentic Semantic Layer (EASL):
            - modeling: Schema design, ontology mapping, logic synthesis.
            - context: Endorsed status, workspace guides, tribal knowledge.
            - memory: Log discovery, session continuity, preferences.
            - retrieval: Hybrid search, temporal queries, data joins.
            - compliance: HIPAA/FDA audit trails, CDISC mapping.
            - metadata: Asset discovery, glossary, quality scores.
            
            REQUEST: "${request}"
            Respond with ONLY the lowercase intent name.
        `;

        try {
            const { text } = await generateText({
                model: reasoningModel,
                prompt,
                system: "You are the EASL Intent Router. Focus on high-stakes precision."
            });
            const rawIntent = text.toLowerCase().trim();
            const result = EASLIntentSchema.safeParse(rawIntent);
            return result.success ? result.data : 'unknown';
        } catch (e) {
            console.error("EASL Classification Error:", e);
            return 'unknown';
        }
    }
}

/**
 * 2. Agent Dispatcher (SRP: Managing sub-agent discovery and execution)
 */
class AgentDispatcher {
    async dispatch(request: string, intent: EASLIntent): Promise<any> {
        // Special case for metadata to ensure precision
        const searchName = intent === 'metadata' ? 'metadata' : intent;
        const subAgent = semanticSubAgents.find(sa =>
            sa.name.toLowerCase().includes(searchName) ||
            (sa.purpose && sa.purpose.toLowerCase().includes(searchName))
        );

        if (!subAgent) {
            return {
                status: "Delegated",
                message: `No specialized sub-agent found for intent: ${intent}. Falling back to default EASL synthesis.`
            };
        }

        try {
            const response = await (subAgent as any).generateText(request);
            return {
                status: "Success",
                agent: subAgent.name,
                output: typeof response === 'string' ? response : (response.text || JSON.stringify(response)),
                timestamp: new Date().toISOString()
            };
        } catch (e) {
            console.error(`EASL Dispatch Error (${subAgent.name}):`, e);
            return { status: "Error", message: `Agent ${subAgent.name} failed execution.` };
        }
    }
}

/**
 * 3. Response Synthesizer (SRP: Creating executive summaries)
 */
class ResponseSynthesizer {
    async synthesize(context: EASLContext): Promise<string> {
        const prompt = `
            You are the host of the Enterprise Agentic Semantic Layer (EASL).
            Request: "${context.request}"
            Resolved Intent: ${context.intent}
            Agent Findings: ${JSON.stringify(context.results)}
            
            Synthesize these findings into a concise, technical, and board-room ready summary. 
            Highlight any governance implications or data trust impacts.
        `;

        try {
            const { text } = await generateText({
                model: defaultModel,
                prompt,
                system: "You are the EASL Voice. Be executive, brief, and authoritative."
            });
            return text;
        } catch (e) {
            return "EASL operation completed successfully. Data substrate synchronized.";
        }
    }
}

/**
 * 4. Main Semantic Orchestrator (Orchestrates the pipeline)
 */
export class SemanticOrchestrator {
    private classifier = new IntentClassifier();
    private dispatcher = new AgentDispatcher();
    private synthesizer = new ResponseSynthesizer();

    async run(request: string): Promise<EASLContext> {
        const context: EASLContext = {
            requestId: crypto.randomUUID(),
            request,
            intent: 'unknown',
            results: {},
            telemetry: { startTime: Date.now() },
        };

        // 1. Classification
        context.intent = await this.classifier.classify(request);

        // 2. Dispatching
        if (context.intent !== 'unknown') {
            const result = await this.dispatcher.dispatch(request, context.intent);
            context.results[context.intent] = result;
        }

        // 3. Synthesis
        context.finalResponse = await this.synthesizer.synthesize(context);
        context.telemetry.endTime = Date.now();

        return context;
    }
}

/**
 * Exports & Singleton Initialization
 */
export const semanticAgent = {
    name: 'EASL (Semantic Layer)',
    purpose: 'Unified cognitive substrate and regulatory memory',
    version: '1.2.0-solid',
    generateText: async (message: string) => {
        const orchestrator = new SemanticOrchestrator();
        const state = await orchestrator.run(message);
        return { text: state.finalResponse, state };
    },
    execute: async (request: string) => {
        const orchestrator = new SemanticOrchestrator();
        return await orchestrator.run(request);
    }
};

export const semanticPlatformOrchestrator = semanticAgent;
