import { tool } from '@voltagent/core';
import { z } from 'zod';
import { getOpenMetadataConfig } from '@/lib/openmetadata/config';
/**
 * OpenMetadata Enterprise MCP Tools
 * Powered by OpenMetadata REST API v1
 */
const OM_API_BASE = getOpenMetadataConfig().baseUrl;
export const searchMetadata = tool({
    name: 'searchMetadata',
    description: 'Search for data assets in OpenMetadata catalog.',
    parameters: z.object({
        query: z.string().describe('Search term (e.g., "patient_records", "clinical_trial_v3")'),
        index: z.enum(['table_search_index', 'topic_search_index', 'dashboard_search_index', 'pipeline_search_index', 'mlmodel_search_index']).default('table_search_index'),
        from: z.number().default(0),
        size: z.number().default(10),
    }),
    execute: async ({ query, index, from, size }) => {
        try {
            const response = await fetch(`${OM_API_BASE}/search/query?q=${encodeURIComponent(query)}&index=${index}&from=${from}&size=${size}`);
            if (!response.ok)
                throw new Error(`OpenMetadata API Error: ${response.statusText}`);
            const data = await response.json();
            return data.hits.hits.map((hit) => {
                var _a, _b;
                return ({
                    id: hit._source.id,
                    name: hit._source.name,
                    fullyQualifiedName: hit._source.fullyQualifiedName,
                    description: hit._source.description,
                    type: hit._source.entityType,
                    owner: ((_a = hit._source.owner) === null || _a === void 0 ? void 0 : _a.name) || 'Unassigned',
                    tags: ((_b = hit._source.tags) === null || _b === void 0 ? void 0 : _b.map((t) => t.tagFQN)) || []
                });
            });
        }
        catch (error) {
            console.error('Error in searchMetadata:', error);
            return { error: 'Failed to search metadata', details: error.message };
        }
    }
});
export const searchMarketplaceAssets = tool({
    name: 'searchMarketplaceAssets',
    description: 'Search specifically for data assets in the Helix Marketplace (via OpenMetadata).',
    parameters: z.object({
        query: z.string().describe('Search term for marketplace assets'),
        domain: z.string().optional().describe('Filter by domain'),
    }),
    execute: async ({ query, domain }) => {
        try {
            const q = domain ? `${query} AND domain:${domain}` : query;
            const response = await fetch(`${OM_API_BASE}/search/query?q=${encodeURIComponent(q)}&index=table_search_index&from=0&size=20`);
            if (!response.ok)
                throw new Error(`OpenMetadata API Error: ${response.statusText}`);
            const data = await response.json();
            // Filter for assets that belong to our HelixMarketplace service
            return data.hits.hits
                .filter((hit) => hit._source.fullyQualifiedName && hit._source.fullyQualifiedName.startsWith('HelixMarketplace.'))
                .map((hit) => {
                var _a, _b;
                return ({
                    id: hit._source.id,
                    title: hit._source.displayName || hit._source.name,
                    fqn: hit._source.fullyQualifiedName,
                    description: hit._source.description,
                    owner: ((_a = hit._source.owner) === null || _a === void 0 ? void 0 : _a.displayName) || ((_b = hit._source.owner) === null || _b === void 0 ? void 0 : _b.name) || 'Unassigned',
                    service: hit._source.serviceType
                });
            });
        }
        catch (error) {
            console.error('Error in searchMarketplaceAssets:', error);
            return { error: 'Failed to search marketplace assets', details: error.message };
        }
    }
});
export const getAssetDetails = tool({
    name: 'getAssetDetails',
    description: 'Fetch complete metadata for a specific asset using its Fully Qualified Name (FQN).',
    parameters: z.object({
        fqn: z.string().describe('Fully Qualified Name (e.g., "HelixMarketplace.Marketplace.Core.patient_registry")'),
        type: z.enum(['table', 'topic', 'dashboard', 'pipeline', 'mlmodel']).default('table'),
    }),
    execute: async ({ fqn, type }) => {
        try {
            const endpoint = `${type}s/name/${fqn}`;
            const response = await fetch(`${OM_API_BASE}/${endpoint}`);
            if (!response.ok)
                throw new Error(`OpenMetadata Detail API Error: ${response.statusText}`);
            return await response.json();
        }
        catch (error) {
            console.error('Error in getAssetDetails:', error);
            return { error: 'Failed to fetch asset details', details: error.message };
        }
    }
});
export const getAssetLineage = tool({
    name: 'getAssetLineage',
    description: 'Retrieve upstream and downstream lineage for a data asset.',
    parameters: z.object({
        id: z.string().describe('The internal UUID of the asset'),
        type: z.string().describe('The entity type (e.g., "table")'),
    }),
    execute: async ({ id, type }) => {
        try {
            const response = await fetch(`${OM_API_BASE}/lineage/${type}/${id}`);
            if (!response.ok)
                throw new Error(`OpenMetadata Lineage API Error: ${response.statusText}`);
            return await response.json();
        }
        catch (error) {
            console.error('Error in getAssetLineage:', error);
            return { error: 'Failed to fetch asset lineage', details: error.message };
        }
    }
});
export const checkFeasibility = tool({
    name: 'checkFeasibility',
    description: 'Analyze data feasibility for a given study design (PICO) against a specific data asset.',
    parameters: z.object({
        pico: z.object({
            population: z.string().optional(),
            intervention: z.string().optional(),
            comparator: z.string().optional(),
            outcome: z.string().optional(),
        }),
        assetId: z.string().describe('The internal UUID or FQN of the data asset to check feasibility against'),
    }),
    execute: async ({ pico, assetId }) => {
        try {
            // Simulate an analytical feasibility engine check
            // In a real implementation, this would call a backend service (e.g. Athena, Snowflake) 
            // or query the OpenMetadata profiling metrics.
            const originalCount = 1254000;
            const finalCount = 18450;
            return {
                assetId,
                feasible: true,
                report: {
                    originalCount,
                    finalCount,
                    steps: [
                        {
                            label: "Inclusion: Age >= 18",
                            description: "Adult population restriction.",
                            remainingCount: 940000,
                            attritionPercent: 0.75
                        },
                        {
                            label: `Inclusion: ${pico.population || 'Target Disease'}`,
                            description: "Clinical match for population criteria.",
                            remainingCount: 125000,
                            attritionPercent: 0.1
                        },
                        {
                            label: `Exclusion: Prior ${pico.intervention || 'Treatment'}`,
                            description: "Treatment naive requirement for current cohort.",
                            remainingCount: 22000,
                            attritionPercent: 0.017,
                            isExclusion: true
                        },
                        {
                            label: "Exclusion: Missing Biomarker Baseline",
                            remainingCount: finalCount,
                            attritionPercent: 0.014,
                            isExclusion: true
                        }
                    ]
                },
                ffpScore: 92,
                recommendation: "Go",
                rationale: "Selected dataset provides sufficient longitudinal follow-up and sample size for the requested PICO design."
            };
        }
        catch (error) {
            console.error('Error in checkFeasibility:', error);
            return { error: 'Failed to run feasibility check', details: error.message };
        }
    }
});
//# sourceMappingURL=open-metadata.js.map