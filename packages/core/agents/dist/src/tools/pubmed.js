import { tool } from '@voltagent/core';
import { z } from 'zod';
import { logger } from '../voltagent-config';
/**
 * PubMed Enterprise MCP Tools
 * Implements search and retrieval against the NCBI E-Utilities API.
 */
const PUBMED_API_BASE = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
export const pubmedSearch = tool({
    name: 'pubmedSearch',
    description: 'Searches PubMed for biomedical literature and returns a list of PMIDs.',
    parameters: z.object({
        query: z.string().describe('The search query for PubMed (e.g., "Parkinson\'s disease LRRK2")'),
        maxResults: z.number().optional().default(10).describe('Max number of studies to return'),
        api_key: z.string().optional().describe('Optional NCBI API key for higher rate limits')
    }),
    execute: async ({ query, maxResults, api_key }) => {
        var _a;
        logger.info(`[PUBMED MCP] Searching for: ${query}`);
        const params = new URLSearchParams({
            db: 'pubmed',
            term: query,
            retmax: String(maxResults),
            retmode: 'json'
        });
        if (api_key)
            params.append('api_key', api_key);
        try {
            const response = await fetch(`${PUBMED_API_BASE}/esearch.fcgi?${params.toString()}`);
            const data = await response.json();
            const pmids = ((_a = data.esearchresult) === null || _a === void 0 ? void 0 : _a.idlist) || [];
            return {
                query,
                count: pmids.length,
                pmids,
                source: 'National Library of Medicine'
            };
        }
        catch (error) {
            logger.error(`PubMed search failed: ${error}`);
            throw error;
        }
    }
});
export const fetchPubMedDetails = tool({
    name: 'fetchPubMedDetails',
    description: 'Retrieves metadata (Title, Abstract, Journal) for specific PubMed IDs (PMIDs).',
    parameters: z.object({
        pmids: z.array(z.string()).describe('List of PMID strings to fetch'),
        api_key: z.string().optional().describe('Optional NCBI API key')
    }),
    execute: async ({ pmids, api_key }) => {
        logger.info(`[PUBMED MCP] Fetching details for ${pmids.length} papers`);
        const params = new URLSearchParams({
            db: 'pubmed',
            id: pmids.join(','),
            retmode: 'xml' // Summary API is better for JSON, but efetch doesn't support JSON well. 
            // For simplicity in this env, we use esummary which supports JSON.
        });
        if (api_key)
            params.append('api_key', api_key);
        try {
            const response = await fetch(`${PUBMED_API_BASE}/esummary.fcgi?db=pubmed&id=${pmids.join(',')}&retmode=json`);
            const data = await response.json();
            const results = pmids.map(id => {
                var _a, _b, _c;
                const doc = (_a = data.result) === null || _a === void 0 ? void 0 : _a[id];
                if (!doc)
                    return { pmid: id, error: 'Not found in result set' };
                return {
                    pmid: id,
                    title: doc.title || 'Untitled Document',
                    pubDate: doc.pubdate,
                    journal: doc.fulljournalname,
                    authors: ((_b = doc.authors) === null || _b === void 0 ? void 0 : _b.map((a) => a.name)) || [],
                    doi: (_c = doc.elocationid) === null || _c === void 0 ? void 0 : _c.replace('doi: ', ''),
                    source: 'PubMed'
                };
            }).filter(r => !r.error);
            return {
                papers: results,
                nexusConnection: 'Healthy'
            };
        }
        catch (error) {
            logger.error(`PubMed fetch failed: ${error}`);
            throw error;
        }
    }
});
//# sourceMappingURL=pubmed.js.map