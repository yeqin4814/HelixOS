/**
 * Search Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { z } from 'zod';
import { generateText, tool } from 'ai';
import { defaultModel, logger, reasoningModel } from '../voltagent-config';
import { assetSearchTool } from './search-platform-agent';
import { crawlerAgent, indexerAgent, semanticistAgent } from './sub-agents';
import { getOntologyContextByDomain, OntologyObject, OntologyAction } from '../../semantic-registry';
import { dispatchSemanticAction } from '../../actions/semantic-actions';

export const SearchPlatformStateSchema = z.object({
    requestId: z.string(),
    request: z.string(),
    intent: z.enum(['discovery', 'recommendation', 'performance', 'federation', 'unknown']),
    results: z.record(z.string(), z.any()).default({}),
    finalResponse: z.string().optional(),
    telemetry: z.object({
        startTime: z.number(),
        endTime: z.number().optional(),
        tokenUsage: z.number().default(0),
    }),
});

export type SearchPlatformState = z.infer<typeof SearchPlatformStateSchema>;


class SearchOrchestrator {
    private state: SearchPlatformState;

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
            You are the Search Platform Router for Helix OS.
            Classify the intent:
            - discovery: Finding specific assets or data (Crawling/Discovery). Uses ${availableActionNames}
            - recommendation: Suggesting related data (Semantic analysis). Uses ${availableActionNames}
            - performance: Indexing and tuning search (Indexing). Uses ${availableActionNames}
            - federation: Searching external catalogs. Uses ${availableActionNames}
            
            REQUEST: "${this.state.request}"
            Respond with only the intent name.
        `;

        try {
            const response = await (reasoningModel as any).call({ prompt });
            const rawIntent = typeof response === 'string' ? response.toLowerCase().trim() : response?.text?.toLowerCase()?.trim();
            this.state.intent = ['discovery', 'recommendation', 'performance', 'federation'].includes(rawIntent) ? rawIntent as any : 'unknown';
        } catch (e) {
            this.state.intent = 'unknown';
        }
    }

    private async dispatch() {
        try {
            switch (this.state.intent) {
                case 'discovery':
                    const crawlerResult = await crawlerAgent.generateText(this.state.request);
                    this.state.results.crawler = crawlerResult.state;
                    break;
                case 'recommendation':
                    const semanticistResult = await semanticistAgent.generateText(this.state.request);
                    this.state.results.semanticist = semanticistResult.state;
                    break;
                case 'performance':
                    const indexerResult = await indexerAgent.generateText(this.state.request);
                    this.state.results.indexer = indexerResult.state;
                    break;
                default:
                    this.state.results.general = "Search operation initiated.";
            }
        } catch (e) {
            logger.error(`Search dispatch failed: ${e}`);
        }
    }

    private async synthesis() {
        const ontology = getOntologyContextByDomain('Global');

        const prompt = `
            You are an Ontology-Aware Search Agent for Helix OS.
            Synthesize a response for: "${this.state.request}"
            Results: ${JSON.stringify(this.state.results)}
            
            Mention if 'The Crawler', 'The Indexer', or 'The Semanticist' was used.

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
                    DiscoverCatalogAsset: tool({
                        description: 'Crawls and discovers new assets within internal data lakes.',
                        parameters: z.object({
                            catalogId: z.string().describe('The Semantic Object ID of the federated catalog asset'),
                            query: z.string().describe('The discovery query string')
                        }),
                        execute: async (args: any) => {
                            logger.info(`[SEMANTIC LAYER] Discovering asset in catalog ${args.catalogId} for query: ${args.query}`);
                            return (await dispatchSemanticAction('DiscoverCatalogAsset', args)) as any;
                        }
                    }),
                    TuneSearchIndex: tool({
                        description: 'Tunes ranking weights and embeddings for semantic search.',
                        parameters: z.object({
                            indexId: z.string().describe('The Semantic Object ID of the search index'),
                            weights: z.record(z.string(), z.number()).describe('Ranking weights adjustments')
                        }),
                        execute: async (args: any) => {
                            logger.info(`[SEMANTIC LAYER] Tuning search index ${args.indexId}`);
                            return (await dispatchSemanticAction('TuneSearchIndex', args)) as any;
                        }
                    }),
                    FederateExternalCatalog: tool({
                        description: 'Searches integrated external catalog sources via federation.',
                        parameters: z.object({
                            catalogId: z.string().describe('The Semantic Object ID of the federated catalog asset'),
                            externalQuery: z.string().describe('The federated external query string')
                        }),
                        execute: async (args: any) => {
                            logger.info(`[SEMANTIC LAYER] Federating external catalog ${args.catalogId} for query: ${args.externalQuery}`);
                            return (await dispatchSemanticAction('FederateExternalCatalog', args)) as any;
                        }
                    })
                }
            });

            if (toolCalls && toolCalls.length > 0) {
                this.state.finalResponse = `Executed semantic actions: ${toolCalls.map(t => t.toolName).join(', ')}. ${text}`;
                this.state.results.semanticActions = toolCalls;
            } else {
                this.state.finalResponse = text || "Search complete.";
            }

        } catch (e) {
            this.state.finalResponse = "Discovery assessment complete.";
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

export const searchPlatformOrchestrator = {
    name: 'Search Agent',
    purpose: 'Enables asset discovery, semantic search, and cross-catalog federation',
    version: '1.0.0-rc',
    getSubAgents: () => [crawlerAgent, indexerAgent, semanticistAgent],
    generateText: async (message: string) => {
        const orchestrator = new SearchOrchestrator(message);
        const state = await orchestrator.run();
        return { text: state.finalResponse, state };
    }
};
