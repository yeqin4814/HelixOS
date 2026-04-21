/**
 * Nexus Provider (NeMo-Claw Bridge)
 * 
 * Orchestrates secure, sandboxed agent execution via NVIDIA NeMo-Claw.
 * Communicates with the remote Linux host (100.102.193.58) via Cloudflare Tunnel.
 */

import axios from 'axios';
import { logger } from "@/packages/core/agents/src/voltagent-config";

export interface NexusConfig {
    baseUrl: string; // http://100.102.193.58:8008/v1
    apiKey?: string;
}

export interface SandboxResult {
    sandboxId: string;
    status: 'provisioning' | 'ready' | 'failed';
    auditLogUrl?: string;
}

export class NexusProvider {
    private useProxy: boolean;
    private mock: boolean;

    // Static mock storage for persistence across provider instances (simplified state)
    private static mockState = {
        notebooks: [
            { id: 'nb_demo_1', name: 'Cardiology Review', findings: [] },
            { id: 'nb_demo_2', name: 'Oncology Insights', findings: [] }
        ],
        notes: [] as any[]
    };

    constructor(config?: { useProxy?: boolean, mock?: boolean }) {
        this.useProxy = config?.useProxy ?? true;
        this.mock = config?.mock ?? false;
    }

    private async request(method: 'GET' | 'POST', endpoint: string, data?: any) {
        if (this.mock) {
            // Simulate network latency (100ms - 400ms)
            const latency = Math.floor(Math.random() * 300) + 100;
            await new Promise(resolve => setTimeout(resolve, latency));
            
            if (endpoint.includes('/warmup')) return { status: 'ok' };
            if (endpoint.includes('/logs')) return [
                { timestamp: new Date().toISOString(), message: "Container started" },
                { timestamp: new Date().toISOString(), message: "Running blueprint: scientific-screener-v1" }
            ];
            
            return {
                id: `sbx_${Math.random().toString(36).substring(7)}`,
                status: 'provisioning',
                blueprint_id: data?.blueprint_id || 'default'
            };
        }

        if (this.useProxy) {
            console.log(`[NexusProvider] Proxying ${method} ${endpoint} via /api/nexus`);
            const response = await axios({
                method: 'POST', // Always POST to the proxy for simplicity
                url: '/api/nexus',
                data: {
                    endpoint,
                    data,
                    method // Original method
                }
            });
            return response.data;
        }
        // Direct call (if needed for some reason, e.g. server-side)
        const baseUrl = process.env.NEXUS_BASE_URL || "http://100.102.193.58:8008/v1";
        const response = await axios({
            method,
            url: `${baseUrl}${endpoint}`,
            data
        });
        return response.data;
    }

    /**
     * Provision a new NeMo-Claw sandbox on the remote host.
     */
    async provisionSandbox(blueprintRef: string): Promise<SandboxResult> {
        try {
            const data = await this.request('POST', '/v1/sandboxes', {
                blueprint_id: blueprintRef,
            });

            return {
                sandboxId: data.id,
                status: 'provisioning',
                auditLogUrl: `/api/nexus?endpoint=/v1/sandboxes/${data.id}/logs`
            };
        } catch (error) {
            console.error('[NexusProvider] Provisioning failed:', error);
            throw new Error('Failed to provision secure sandbox on Nexus host.');
        }
    }

    /**
     * Get audit logs for a specific sandbox.
     */
    async getAuditLogs(sandboxId: string) {
        try {
            return await this.request('GET', `/v1/sandboxes/${sandboxId}/logs`);
        } catch (error) {
            console.error('[NexusProvider] Failed to fetch audit logs:', error);
            return [];
        }
    }

    /**
     * Warmup the nexus host.
     */
    async warmUp() {
        await this.request('POST', '/v1/host/warmup');
    }

    /**
     * Call a generic MCP method (e.g. tools/list, resources/list).
     */
    async callMCPMethod(baseUrl: string, method: string, params: any = {}) {
        logger.info(`[NexusProvider] Calling MCP Method: ${method} at ${baseUrl}`);
        try {
            const initResponse = await axios({
                method: 'GET',
                url: baseUrl,
                headers: { 'Accept': 'text/event-stream' },
                timeout: 5000,
                validateStatus: null
            }).catch(e => e.response || { headers: {} });

            const sessionId = initResponse.headers['mcp-session-id'];
            const postUrl = sessionId ? `${baseUrl}?sessionId=${sessionId}` : baseUrl;

            const response = await axios({
                method: 'POST',
                url: postUrl,
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json, text/event-stream',
                    'mcp-session-id': sessionId
                },
                data: {
                    jsonrpc: '2.0',
                    method,
                    params,
                    id: Date.now()
                }
            });

            // Handle SSE framing
            if (typeof response.data === 'string') {
                const dataMatch = response.data.match(/data:\s*(\{[\s\S]*\})/);
                if (dataMatch) {
                    try {
                        return JSON.parse(dataMatch[1]);
                    } catch (e) {}
                }
            }

            return response.data;
        } catch (error: any) {
            logger.error(`[NexusProvider] MCP ${method} failed: ${error.message}`);
            throw error;
        }
    }

    /**
     * Call the Medical MCP server hosted on Nexus.
     * Provides access to authoritative medical data sources.
     */
    async callMedicalTool(toolName: string, args: any) {
        return this.callMCPTool(process.env.MEDICAL_MCP_URL || "https://medical.clinivisa.com/mcp", toolName, args);
    }

    /**
     * Call the Open Notebook MCP server hosted on Nexus.
     * Provides access to project research and study-specific knowledge.
     */
    async callNotebookTool(toolName: string, args: any) {
        return this.callMCPTool(process.env.OPEN_NOTEBOOK_MCP_URL || "https://notebook-mcp.clinivisa.com/mcp", toolName, args);
    }

    /**
     * Executes the "Triple Retrieval Pattern" (BM25 + Vector + Knowledge Graph).
     * Follows the blueprint from LLM Wiki v2 for high-fidelity discovery.
     */
    async tripleSearch(query: string, limit: number = 10) {
        logger.info(`[NexusProvider] Executing Triple Search: ${query}`);
        
        try {
            // 1. Concurrent Search Execution across three distinct retrieval streams
            const [vectorRes, keywordRes, graphRes] = await Promise.all([
                this.callNotebookTool('vector_search', { query, limit }),
                this.callNotebookTool('keyword_search', { query, limit }),
                this.callNotebookTool('graph_search', { query, limit })
            ]);

            // 2. Parse results (handling text/JSON variety from MCP)
            const parse = (res: any) => {
                try {
                    const parsed = typeof res === 'string' ? JSON.parse(res) : res;
                    return parsed.findings || parsed.data?.findings || [];
                } catch (e) {
                    return [];
                }
            };

            const vectorFindings = parse(vectorRes);
            const keywordFindings = parse(keywordRes);
            const graphFindings = parse(graphRes);

            // 3. Reciprocal Rank Fusion (RRF) for weighted consensus
            return this.fuseResults([vectorFindings, keywordFindings, graphFindings]);
            
        } catch (error) {
            logger.error(`[NexusProvider] Triple Search failed: ${error}`);
            // Fallback to basic oracle search if triple search fails
            const fallback = await this.callNotebookTool('oracle_search', { query, limit });
            try {
                const parsed = typeof fallback === 'string' ? JSON.parse(fallback) : fallback;
                return parsed.findings || parsed.data?.findings || [];
            } catch (e) {
                return [];
            }
        }
    }

    /**
     * Reciprocal Rank Fusion (RRF) Algorithm
     * Combines multiple ranked lists into a single score.
     */
    private fuseResults(resultSets: any[][], k = 60) {
        const scores: Record<string, number> = {};
        const items: Record<string, any> = {};

        resultSets.forEach((set) => {
            set.forEach((item, rank) => {
                const id = item.id;
                if (!id) return;
                items[id] = item;
                // RRF Score: Sum( 1 / (k + rank) )
                scores[id] = (scores[id] || 0) + (1 / (k + rank + 1));
            });
        });

        return Object.values(items)
            .map(item => ({ 
                ...item, 
                relevance: (item.relevance || 0.5) * 0.7 + (scores[item.id] || 0) * 0.3,
                rrfScore: scores[item.id] 
            }))
            .sort((a, b) => b.rrfScore - a.rrfScore);
    }

    private normalizeResponse(responseData: any): string {
        // If it's already an error, return it
        if (responseData.error) {
            return JSON.stringify({
                success: false,
                error: typeof responseData.error === 'string' ? responseData.error : (responseData.error.message || 'Unknown MCP Error')
            });
        }

        // Standard MCP tool result pattern
        if (responseData.result && responseData.result.content) {
            const text = responseData.result.content[0]?.text;
            if (typeof text === 'string') {
                try {
                    // If the text itself is a JSON string of a result object, use its data
                    const parsed = JSON.parse(text);
                    if (parsed && typeof parsed === 'object') {
                        return JSON.stringify({
                            success: true,
                            data: parsed.data || parsed.results || parsed,
                            ...parsed
                        });
                    }
                } catch (e) {
                    // Not JSON text, just return as a data field
                    return JSON.stringify({ success: true, data: text });
                }
            }
            return JSON.stringify({ success: true, data: responseData.result.content });
        }

        // Generic result extraction
        const result = responseData.result ?? responseData;
        
        // If it's already in our success/data format, return it stringified
        if (result && typeof result === 'object' && ('success' in result || 'data' in result)) {
            return JSON.stringify({
                success: result.success ?? true,
                data: result.data ?? result,
                ...result
            });
        }

        return JSON.stringify({
            success: true,
            data: result
        });
    }

    private async callMCPTool(baseUrl: string, toolName: string, args: any): Promise<string> {
        if (this.mock) {
            logger.info(`[NexusProvider] [MOCK] Calling MCP Tool: ${toolName}`);
            await new Promise(resolve => setTimeout(resolve, 300));
            // In mock mode, we manually return stringified normalized objects already
            // but let's make it more robust.

            let mockResult: any = { success: true, data: {} };

            if (toolName === 'create_notebook') {
                const newNotebook = { 
                    id: `nb_${Math.random().toString(36).substring(7)}`, 
                    name: args.title || 'Untitled',
                    findings: [],
                    createdAt: new Date()
                };
                NexusProvider.mockState.notebooks.push(newNotebook);
                mockResult = { success: true, data: newNotebook };
            } else if (toolName === 'list_notebooks') {
                mockResult = { success: true, data: NexusProvider.mockState.notebooks };
            } else if (toolName === 'get_notebook') {
                const notebooks = (NexusProvider.mockState as any).notebooks;
                const nb = notebooks.find((n: any) => n.id === args.notebook_id) || notebooks[0];
                mockResult = { success: true, data: nb };
            } else if (toolName === 'create_note') {
                const newNote = { 
                    id: `nt_${Math.random().toString(36).substring(7)}`, 
                    title: args.title,
                    content: args.content,
                    notebook_id: args.notebook_id
                };
                NexusProvider.mockState.notes.push(newNote);
                const notebooks = (NexusProvider.mockState as any).notebooks;
                const nb = notebooks.find((n: any) => n.id === args.notebook_id);
                if (nb) {
                    if (!nb.findings) nb.findings = [];
                    (nb as any).findings.push(newNote);
                }
                mockResult = { success: true, data: newNote };
            } else if (toolName === 'oracle_search' || toolName === 'vector_search' || toolName === 'keyword_search' || toolName === 'graph_search') {
                mockResult = { success: true, findings: [] };
            }
            
            return JSON.stringify(mockResult);
        }

        logger.info(`[NexusProvider] Calling MCP Tool: ${toolName} at ${baseUrl}`);
        let host = 'medical.clinivisa.com';
        if (baseUrl.includes('notebook')) host = 'notebook-mcp.clinivisa.com';
        
        try {
            const initResponse = await axios({
                method: 'GET',
                url: baseUrl,
                headers: { 'Accept': 'text/event-stream', 'Host': host },
                timeout: 3000, 
                validateStatus: (_) => true 
            }).catch(() => ({ headers: {} } as any));

            const sessionId = initResponse.headers?.['mcp-session-id'] || initResponse.headers?.['session-id'];
            const postUrl = sessionId ? `${baseUrl}?sessionId=${sessionId}` : baseUrl;

            const response = await axios({
                method: 'POST',
                url: postUrl,
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json, text/event-stream',
                    'mcp-session-id': sessionId,
                    'Host': host
                },
                data: {
                    jsonrpc: '2.0',
                    method: 'tools/call',
                    params: { name: toolName, arguments: args || {} },
                    id: Date.now()
                }
            });

            let responseData = response.data;
            if (typeof responseData === 'string') {
                const dataMatch = responseData.match(/data:\s*(\{[\s\S]*\})/);
                if (dataMatch) {
                    try { responseData = JSON.parse(dataMatch[1]); } catch (e) {}
                }
            }

            return this.normalizeResponse(responseData);
        } catch (error: any) {
            const status = error.response?.status;
            const detail = error.response?.data ? JSON.stringify(error.response.data) : error.message;
            logger.error(`[NexusProvider] MCP ${toolName} failed at ${baseUrl}: [${status}] ${detail}`);
            return JSON.stringify({
                success: false,
                error: detail,
                status
            });
        }
    }
}

/** Singleton instance for server-side use (e.g. discovery-actions) */
export const nexus = new NexusProvider({
    mock: process.env.NODE_ENV === 'development' && !process.env.OPEN_NOTEBOOK_MCP_URL
});
