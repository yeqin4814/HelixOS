import { tool } from '@voltagent/core';
import { z } from 'zod';
import { logger } from '../voltagent-config';

/**
 * Unified Brain MCP Connector
 * 
 * Provides persistent, semantic memory graph access for agent teams.
 * This connects to the Unified Brain MCP server which handles embeddings,
 * relational linking, and hybrid retrieval.
 * 
 * @deprecated This module is in compatibility mode. Route new memory operations through
 * the typed memory gateway (packages/core/agents/src/memory/) instead.
 */

import { resolveLocalUrl } from '../blackwell-optimize';

const UNIFIED_BRAIN_BASE = resolveLocalUrl(process.env.UNIFIED_BRAIN_URL || 'http://localhost:3001/mcp');
logger.warn('[DEPRECATION] unified-brain.ts is in compatibility mode. Route new code through the memory gateway.');
logger.info(`[UNIFIED BRAIN] Using base URL: ${UNIFIED_BRAIN_BASE}`);

async function callMcpTool(name: string, args: any) {
    try {
        const response = await fetch(UNIFIED_BRAIN_BASE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json, text/event-stream'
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
            throw new Error(`Unified Brain MCP Error (${response.status}): ${errorText}`);
        }

        const text = await response.text();
        // The MCP server (via bridge) returns SSE-formatted messages
        const dataMatch = text.match(/data: ({.*})/);
        if (!dataMatch) {
            // Fallback for direct JSON responses if not using SSE bridge
            try {
                const json = JSON.parse(text);
                if (json.result?.content?.[0]?.text) {
                    return json.result.content[0].text;
                }
                if (json.error) throw new Error(json.error.message);
                return text;
            } catch {
                throw new Error(`Failed to parse MCP response: ${text.substring(0, 100)}...`);
            }
        }

        const data = JSON.parse(dataMatch[1]);
        if (data.error) {
            throw new Error(`MCP Tool Error: ${data.error.message}`);
        }

        if (!data.result?.content?.[0]?.text) {
            throw new Error(`MCP Response missing text content: ${JSON.stringify(data)}`);
        }

        return data.result.content[0].text;
    } catch (error) {
        logger.error(`[UNIFIED BRAIN] Tool call failed (${name}): ${error}`);
        throw error;
    }
}

export const unifiedBrain = {
    upsertMemoryNode: async (args: { id?: string; label: string; type: string; content?: string; properties?: Record<string, any>; metadata?: Record<string, any> }) => {
        logger.info(`[UNIFIED BRAIN] Upserting node: ${args.label} (${args.type})`);
        
        // Map the LoopArbiter id/properties to the underlying MCP structure
        const mcpArgs = {
            type: args.type.toLowerCase(),
            label: args.id || args.label, 
            content: args.content || args.properties?.description || args.properties?.summary || `Node of type ${args.type}`,
            metadata: { 
                ...(args.properties || {}), 
                ...(args.metadata || {}),
                originalLabel: args.label,
                originalType: args.type
            }
        };
        
        const resultString = await callMcpTool('upsert_memory_node', mcpArgs);
        return JSON.parse(resultString);
    },
    
    searchMemoryGraph: async (args: { query: string; topK?: number }) => {
        logger.info(`[UNIFIED BRAIN] Searching graph for: ${args.query}`);
        const resultString = await callMcpTool('search_memory_graph', args);
        return JSON.parse(resultString);
    },

    createRelation: async (args: { sourceId: string; targetId: string; relation: string; weight?: number }) => {
        logger.info(`[UNIFIED BRAIN] Creating relation: ${args.sourceId} -> ${args.targetId}`);
        return await callMcpTool('create_relation', args);
    },

    retrieveWithTraversal: async (args: { startNodeId: string; depth?: number }) => {
        logger.info(`[UNIFIED BRAIN] Traversing from: ${args.startNodeId}`);
        const resultString = await callMcpTool('retrieve_with_traversal', args);
        return JSON.parse(resultString);
    },

    getBrainStats: async () => {
        const resultString = await callMcpTool('get_graph_stats', {});
        return JSON.parse(resultString);
    }
};

// Export individual tools (wrapped)
export const upsertMemoryNode = tool({
    name: 'upsertMemoryNode',
    description: 'Creates or updates a node in the memory graph and generates its embedding for context retrieval.',
    parameters: z.object({
        type: z.enum(['concept', 'file', 'symbol', 'note']).describe('The category of knowledge'),
        label: z.string().describe('Unique identifier for the node (e.g. filename or concept name)'),
        content: z.string().describe('The actual knowledge content or summary'),
        metadata: z.record(z.string(), z.string()).optional().describe('Key-value pairs for filtering')
    }),
    execute: async (args) => {
        return await unifiedBrain.upsertMemoryNode(args as any);
    }
});

export const searchMemoryGraph = tool({
    name: 'searchMemoryGraph',
    description: 'Semantically search the memory graph for existing knowledge based on a query.',
    parameters: z.object({
        query: z.string().describe('The search query or context requirement'),
        topK: z.number().optional().default(5).describe('Number of relevant nodes to return')
    }),
    execute: async (args) => {
        return await unifiedBrain.searchMemoryGraph(args);
    }
});

export const createRelation = tool({
    name: 'createRelation',
    description: 'Links two existing nodes with a relationship.',
    parameters: z.object({
        sourceId: z.string().describe('ID or Type:Label of the source node'),
        targetId: z.string().describe('ID or Type:Label of the target node'),
        relation: z.enum(['relates_to', 'depends_on', 'implements', 'references', 'similar_to', 'contains', 'contains_turn', 'performed_by']),
        weight: z.number().min(0).max(1).optional().default(0.5).describe('Strength of the link')
    }),
    execute: async (args) => {
        return await unifiedBrain.createRelation(args as any);
    }
});

export const retrieveWithTraversal = tool({
    name: 'retrieveWithTraversal',
    description: 'Explore the graph neighborhood of a specific node to discover related context.',
    parameters: z.object({
        startNodeId: z.string().describe('The ID or Type:Label to traverse from'),
        depth: z.number().optional().default(2)
    }),
    execute: async (args) => {
        return await unifiedBrain.retrieveWithTraversal(args);
    }
});

export const getBrainStats = tool({
    name: 'getBrainStats',
    description: 'Monitoring tool returning counts of nodes, edges, and types in the memory graph.',
    parameters: z.object({}),
    execute: async () => {
        return await unifiedBrain.getBrainStats();
    }
});

export const collectFindings = tool({
    name: 'collectFindings',
    description: 'Parses OMC-style structured markers from text and upserts them as linked nodes in the memory graph.',
    parameters: z.object({
        text: z.string().describe('The text block containing [OBJECTIVE], [FINDING], etc.'),
        missionId: z.string().describe('The identifier for the research mission or campaign')
    }),
    execute: async (args) => {
        logger.info(`[UNIFIED BRAIN] Parsing findings for mission: ${args.missionId}`);
        
        const markers = {
            objective: /\[OBJECTIVE\]\s*(.*)/i,
            data: /\[DATA\]\s*(.*)/i,
            finding: /\[FINDING\]\s*(.*)/ig,
            stat: /\[STAT:(\w+)\]\s*(.*)/ig,
            limitation: /\[LIMITATION\]\s*(.*)/ig
        };

        const objectiveMatch = args.text.match(markers.objective);
        
        const nodes: any[] = [];
        const relations: any[] = [];

        // 1. Mission Node
        const missionRef = { type: 'note', label: `mission:${args.missionId}` };
        nodes.push({
            ...missionRef,
            content: objectiveMatch ? `Objective: ${objectiveMatch[1]}` : 'Active Research Mission',
            metadata: { missionId: args.missionId, source: 'OMC_COLLECTOR' }
        });

        // 2. Findings & Stats
        let match;
        while ((match = markers.finding.exec(args.text)) !== null) {
            const findingLabel = `${args.missionId}:finding:${nodes.length}`;
            const findingRef = { type: 'note', label: findingLabel };
            nodes.push({
                ...findingRef,
                content: match[1],
                metadata: { type: 'finding', missionId: args.missionId }
            });
            relations.push({ source: missionRef, target: findingRef, relation: 'contains', weight: 1.0 });
        }

        // 3. Batch Upsert via MCP
        const resultString = await callMcpTool('add_interlinked_context', { nodes, relations });
        const result = JSON.parse(resultString);
        
        return {
            status: 'success',
            nodesCount: nodes.length,
            relationsCount: relations.length,
            brainResponse: result
        };
    }
});
