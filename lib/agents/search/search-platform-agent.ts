/**
 * Search Agent — Platform Agent
 * 
 * Enables asset discovery, semantic search, and cross-catalog federation.
 */

import { Agent, tool } from '@voltagent/core';
import { z } from 'zod';
import { defaultModel } from '../voltagent-config';

export const assetSearchTool = tool({
    name: 'search_assets',
    description: 'Search data assets across the catalog',
    parameters: z.object({
        query: z.string().describe('Search query'),
        assetType: z.enum(['dataset', 'product', 'model', 'report']).optional(),
        domain: z.string().optional().describe('Filter by domain'),
        limit: z.number().default(10),
    }),
    execute: async () => {
        return {
            results: [
                { id: 'DS-001', name: 'Clinical Trials Master', type: 'dataset', domain: 'R&D', quality: 98 },
                { id: 'DS-002', name: 'Patient Demographics', type: 'dataset', domain: 'Clinical', quality: 95 },
            ],
            totalCount: 2,
        };
    },
});

export const searchPlatformAgent = new Agent({
    name: 'Search Agent',
    purpose: 'Enables asset discovery, semantic search, and cross-catalog federation',
    instructions: `You are the Search Agent, helping users discover data assets in Helix OS.
You manage 5 specialized sub-agents:
- The Indexer: Content processing
- The Ranker: Search relevance
- The Recommender: Proactive discovery
- The Curator: Knowledge organization
- The Federator: Cross-catalog search
 
Help users find data assets using natural language.
Provide recommendations and related assets.`,
    model: defaultModel,
    tools: [assetSearchTool],
});
