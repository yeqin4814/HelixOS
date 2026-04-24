import { tool } from '@voltagent/core';
import { z } from 'zod';
import { logger } from '../voltagent-config';
/**
 * Medical MCP Connector
 *
 * Provides unified access to FDA, WHO, Cochrane, ClinicalTrials.gov, and more
 * via the medical-mcp server hosted on the Nexus cluster.
 */
async function callMcpTool(name, args) {
    var _a, _b, _c;
    const medicalMcpBase = process.env.MEDICAL_MCP_URL || 'https://medical.clinivisa.com/mcp';
    const response = await fetch(medicalMcpBase, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json, text/event-stream', // REQUIRED by this MCP implementation
        },
        body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'tools/call',
            params: {
                name,
                arguments: args
            },
            id: Date.now()
        })
    });
    if (!response.ok) {
        const errorText = await response.text();
        const shortError = errorText.length > 200 ? errorText.substring(0, 200) + '...' : errorText;
        throw new Error(`Medical MCP Error (${response.status}): ${shortError}`);
    }
    const text = await response.text();
    // THE MCP server returns SSE-formatted messages (event: message \n data: { ...JSON... })
    // We search for the first 'data:' line and extract the JSON
    const dataMatch = text.match(/data: ({.*})/);
    if (!dataMatch) {
        throw new Error(`Failed to extract data from MCP response: ${text.substring(0, 100)}...`);
    }
    const data = JSON.parse(dataMatch[1]);
    if (data.error) {
        throw new Error(`MCP Tool Error: ${data.error.message}`);
    }
    if (!((_c = (_b = (_a = data.result) === null || _a === void 0 ? void 0 : _a.content) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.text)) {
        throw new Error(`MCP Response missing text content: ${JSON.stringify(data)}`);
    }
    return data.result.content[0].text;
}
export const medicalSearch = tool({
    name: 'medicalSearch',
    description: 'Searches multiple authoritative medical databases (PubMed, Cochrane, ClinicalTrials.gov, Google Scholar).',
    parameters: z.object({
        query: z.string().describe('The search query (e.g. "checkpoint inhibitor resistance mechanisms")')
    }),
    execute: async ({ query }) => {
        logger.info(`[MEDICAL MCP] Performing multi-source search for: ${query}`);
        try {
            const resultText = await callMcpTool('search-medical-databases', { query });
            return {
                query,
                result: resultText,
                source: 'Medical MCP Aggregate'
            };
        }
        catch (error) {
            logger.error(`Medical MCP search failed: ${error}`);
            throw error;
        }
    }
});
export const getHealthStats = tool({
    name: 'getHealthStats',
    description: 'Retrieves global health statistics from the WHO Global Health Observatory.',
    parameters: z.object({
        indicator: z.string().describe('WHO indicator name (e.g. "Child mortality", "Immunization")'),
        country: z.string().optional().describe('Country code (e.g. "USA", "GBR")')
    }),
    execute: async ({ indicator, country }) => {
        logger.info(`[MEDICAL MCP] Fetching health stats: ${indicator}`);
        try {
            const resultText = await callMcpTool('get-child-health-statistics', {
                indicator,
                country,
                limit: 10
            });
            return {
                indicator,
                result: resultText,
                source: 'WHO GHO'
            };
        }
        catch (error) {
            logger.error(`Failed to fetch health stats: ${error}`);
            throw error;
        }
    }
});
export const getDrugDetailsByLabel = tool({
    name: 'getDrugDetailsByLabel',
    description: 'Retrieves comprehensive drug information from the FDA database including pediatric labeling.',
    parameters: z.object({
        drugName: z.string().describe('Brand or generic name of the drug')
    }),
    execute: async ({ drugName }) => {
        logger.info(`[MEDICAL MCP] Fetching FDA details for: ${drugName}`);
        try {
            const resultText = await callMcpTool('search-pediatric-drugs', {
                query: drugName,
                limit: 1
            });
            return {
                drugName,
                result: resultText,
                source: 'FDA/RxNorm'
            };
        }
        catch (error) {
            logger.error(`FDA fetch failed: ${error}`);
            throw error;
        }
    }
});
export const searchClinicalTrials = tool({
    name: 'searchClinicalTrials',
    description: 'Search for clinical studies on ClinicalTrials.gov with protocol detail and recruitment status.',
    parameters: z.object({
        query: z.string().describe('Study condition, drug, or topic (e.g. "type 2 diabetes semaglutide")'),
        limit: z.number().optional().default(10).describe('Maximum number of trials to return')
    }),
    execute: async ({ query, limit }) => {
        logger.info(`[MEDICAL MCP] Searching clinical trials for: ${query}`);
        try {
            const resultText = await callMcpTool('search-clinical-trials', { query, limit });
            return {
                query,
                result: resultText,
                source: 'ClinicalTrials.gov'
            };
        }
        catch (error) {
            logger.error(`ClinicalTrials search failed: ${error}`);
            throw error;
        }
    }
});
export const getClinicalTrialDetails = tool({
    name: 'getClinicalTrialDetails',
    description: 'Fetch complete study protocol and eligibility details for a specific NCT ID.',
    parameters: z.object({
        nctId: z.string().describe('The NCT identifier (e.g., "NCT04505722")')
    }),
    execute: async ({ nctId }) => {
        logger.info(`[MEDICAL MCP] Fetching trial details for: ${nctId}`);
        try {
            const resultText = await callMcpTool('get-clinical-trial-details', { nctId });
            return {
                nctId,
                result: resultText,
                source: 'ClinicalTrials.gov'
            };
        }
        catch (error) {
            logger.error(`ClinicalTrials details fetch failed: ${error}`);
            throw error;
        }
    }
});
//# sourceMappingURL=medical-mcp.js.map