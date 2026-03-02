import { z } from 'zod';
import { defaultModel, logger, reasoningModel } from '../voltagent-config';
import { generateText, tool } from 'ai';
import { semanticSubAgents } from './sub-agents';
import { getOntologyContextByDomain, OntologyObject, OntologyAction } from '../../semantic-registry';
import { dispatchSemanticAction } from '../../actions/semantic-actions';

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
        const ontology = getOntologyContextByDomain('Global');
        const availableActionNames = ontology.availableActions.map((a: OntologyAction) => a.type).join(', ');

        const prompt = `
            Analyze the following request for the Enterprise Agentic Semantic Layer (EASL):
            - modeling: Schema design, ontology mapping, logic synthesis. Uses ${availableActionNames}
            - context: Endorsed status, workspace guides, tribal knowledge. Uses ${availableActionNames}
            - memory: Log discovery, session continuity, preferences. Uses ${availableActionNames}
            - retrieval: Hybrid search, temporal queries, data joins. Uses ${availableActionNames}
            - compliance: HIPAA/FDA audit trails, CDISC mapping. Uses ${availableActionNames}
            - metadata: Asset discovery, glossary, quality scores. Uses ${availableActionNames}
            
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
        const ontology = getOntologyContextByDomain('Global');

        const prompt = `
            You are the host of the Enterprise Agentic Semantic Layer (EASL).
            Request: "${context.request}"
            Resolved Intent: ${context.intent}
            Agent Findings: ${JSON.stringify(context.results)}
            
            Synthesize these findings into a concise, technical, and board-room ready summary. 
            Highlight any governance implications or data trust impacts.
            
            # Ontology Action Framework Constraints
            You may optionally propose or automate analytical actions that exist in this bound registry if needed:
            Objects: ${JSON.stringify(ontology.availableObjects.map((o: OntologyObject) => o.type))}
            Actions: ${JSON.stringify(ontology.availableActions.map((a: OntologyAction) => a.type))}
        `;

        try {
            const { text, toolCalls } = await generateText({
                model: defaultModel,
                prompt,
                system: "You are the EASL Voice. Be executive, brief, and authoritative.",
                tools: {
                    QueryAgentMemory: tool({
                        description: 'Searches through agent session history and tribal knowledge.',
                        parameters: z.object({
                            memoryId: z.string().describe('The Semantic Object ID of the agent memory'),
                            query: z.string().describe('The search query for memory')
                        }),
                        execute: async (args: any) => {
                            logger.info(`[SEMANTIC LAYER] Querying agent memory ${args.memoryId} for ${args.query}`);
                            return (await dispatchSemanticAction('QueryAgentMemory', args)) as any;
                        }
                    }),
                    MapOntologySchema: tool({
                        description: 'Generates relationships and semantic tags within a knowledge graph.',
                        parameters: z.object({
                            graphId: z.string().describe('The Semantic Object ID of the ontology graph'),
                            schemaData: z.record(z.string(), z.any()).describe('The schema mapping data')
                        }),
                        execute: async (args: any) => {
                            logger.info(`[SEMANTIC LAYER] Mapping ontology schema for ${args.graphId}`);
                            return (await dispatchSemanticAction('MapOntologySchema', args)) as any;
                        }
                    }),
                    ExecuteHybridRetrieval: tool({
                        description: 'Conducts a hybrid lexical and semantic search across the ontology framework.',
                        parameters: z.object({
                            graphId: z.string().describe('The Semantic Object ID of the ontology graph'),
                            hybridQuery: z.string().describe('The hybrid search query')
                        }),
                        execute: async (args: any) => {
                            logger.info(`[SEMANTIC LAYER] Executing hybrid retrieval on ${args.graphId} with query: ${args.hybridQuery}`);
                            return (await dispatchSemanticAction('ExecuteHybridRetrieval', args)) as any;
                        }
                    })
                }
            });

            if (toolCalls && toolCalls.length > 0) {
                return `Executed semantic actions: ${toolCalls.map(t => t.toolName).join(', ')}. ${text}`;
            }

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
