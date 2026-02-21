/**
 * Search Platform Orchestrator — Microsoft Agent Framework Refactor (Phase 4)
 */

import { z } from 'zod';
import { defaultModel, logger, reasoningModel } from '../voltagent-config';
import { assetSearchTool } from './search-platform-agent';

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

import { crawlerAgent, indexerAgent, semanticistAgent } from './sub-agents';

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
        const prompt = `
            You are the Search Platform Router for Helix OS.
            Classify the intent:
            - discovery: Finding specific assets or data (Crawling/Discovery)
            - recommendation: Suggesting related data (Semantic analysis)
            - performance: Indexing and tuning search (Indexing)
            - federation: Searching external catalogs
            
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
        const prompt = `
            You are the Search Agent for Helix OS.
            Synthesize a response for: "${this.state.request}"
            Results: ${JSON.stringify(this.state.results)}
            
            Mention if 'The Crawler', 'The Indexer', or 'The Semanticist' was used.
        `;
        try {
            const response = await (defaultModel as any).call({ prompt });
            this.state.finalResponse = typeof response === 'string' ? response : response?.text || "Search complete.";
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
