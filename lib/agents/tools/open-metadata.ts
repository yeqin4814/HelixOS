import { tool } from '@voltagent/core';
import { z } from 'zod';

/**
 * OpenMetadata Enterprise MCP Tools
 * Powered by OpenMetadata REST API v1
 */

const OM_API_BASE = process.env.OPENMETADATA_URL || 'https://clinivisa.com/api/v1';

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
      if (!response.ok) throw new Error(`OpenMetadata API Error: ${response.statusText}`);

      const data = await response.json();
      return data.hits.hits.map((hit: any) => ({
        id: hit._source.id,
        name: hit._source.name,
        fullyQualifiedName: hit._source.fullyQualifiedName,
        description: hit._source.description,
        type: hit._source.entityType,
        owner: hit._source.owner?.name || 'Unassigned',
        tags: hit._source.tags?.map((t: any) => t.tagFQN) || []
      }));
    } catch (error) {
      console.error('Error in searchMetadata:', error);
      return { error: 'Failed to search metadata', details: (error as Error).message };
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
      if (!response.ok) throw new Error(`OpenMetadata API Error: ${response.statusText}`);

      const data = await response.json();
      // Filter for assets that belong to our HelixMarketplace service
      return data.hits.hits
        .filter((hit: any) => hit._source.fullyQualifiedName && hit._source.fullyQualifiedName.startsWith('HelixMarketplace.'))
        .map((hit: any) => ({
          id: hit._source.id,
          title: hit._source.displayName || hit._source.name,
          fqn: hit._source.fullyQualifiedName,
          description: hit._source.description,
          owner: hit._source.owner?.displayName || hit._source.owner?.name || 'Unassigned',
          service: hit._source.serviceType
        }));
    } catch (error) {
      console.error('Error in searchMarketplaceAssets:', error);
      return { error: 'Failed to search marketplace assets', details: (error as Error).message };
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
      if (!response.ok) throw new Error(`OpenMetadata Detail API Error: ${response.statusText}`);

      return await response.json();
    } catch (error) {
      console.error('Error in getAssetDetails:', error);
      return { error: 'Failed to fetch asset details', details: (error as Error).message };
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
      if (!response.ok) throw new Error(`OpenMetadata Lineage API Error: ${response.statusText}`);

      return await response.json();
    } catch (error) {
      console.error('Error in getAssetLineage:', error);
      return { error: 'Failed to fetch asset lineage', details: (error as Error).message };
    }
  }
});
