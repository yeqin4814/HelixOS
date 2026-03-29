/**
 * Nexus Provider (NeMo-Claw Bridge)
 * 
 * Orchestrates secure, sandboxed agent execution via NVIDIA NeMo-Claw.
 * Communicates with the remote Linux host (100.102.193.58) via Cloudflare Tunnel.
 */

import axios from 'axios';
import { logger } from '../agents/voltagent-config';

export interface NexusConfig {
    baseUrl: string; // https://nexus.clinivisa.com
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
        const baseUrl = process.env.NEXUS_BASE_URL || "https://nexus.clinivisa.com";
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

    private async callMCPTool(baseUrl: string, toolName: string, args: any) {
        if (this.mock) {
            logger.info(`[NexusProvider] [MOCK] Calling MCP Tool: ${toolName}`);
            await new Promise(resolve => setTimeout(resolve, 300));

            // Mocked results for common tools
            if (toolName === 'create_notebook') {
                return JSON.stringify({
                    success: true,
                    data: { id: `nb_${Math.random().toString(36).substring(7)}`, name: args.name }
                });
            }
            if (toolName === 'list_notebooks') {
                return JSON.stringify({
                    success: true,
                    data: [
                        { id: 'nb_demo_1', name: 'Cardiology Review', findings: [] },
                        { id: 'nb_demo_2', name: 'Oncology Insights', findings: [] }
                    ]
                });
            }
            if (toolName === 'create_note') {
                return JSON.stringify({
                    success: true,
                    data: { id: `nt_${Math.random().toString(36).substring(7)}`, title: args.title }
                });
            }
            if (toolName === 'oracle_search') {
              return JSON.stringify({
                  success: true,
                  findings: []
              });
            }
            
            return JSON.stringify({ success: true, data: {} });
        }

        logger.info(`[NexusProvider] Calling MCP Tool: ${toolName} at ${baseUrl}`);
        
        // Extract host for routing (mandatory for Nexus cluster vhosts)
        let host = 'medical.clinivisa.com';
        if (baseUrl.includes('notebook')) host = 'notebook-mcp.clinivisa.com';
        
        try {
            // First, get the session and SSE endpoint via GET
            const initResponse = await axios({
                method: 'GET',
                url: baseUrl,
                headers: { 
                    'Accept': 'text/event-stream',
                    'Host': host
                },
                timeout: 3000, 
                validateStatus: (_) => true // Extract session headers even from 400/404 responses
            }).catch(e => {
                // If it really failed network-wise, return empty
                return { headers: {} } as any;
            });

            const sessionId = initResponse.headers?.['mcp-session-id'] || 
                              initResponse.headers?.['session-id'];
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
                    params: { 
                        name: toolName, 
                        arguments: args || {} 
                    },
                    id: Date.now()
                }
            });

            // Handle both plain JSON and SSE framing
            let responseData = response.data;
            if (typeof responseData === 'string') {
                const dataMatch = responseData.match(/data:\s*(\{[\s\S]*\})/);
                if (dataMatch) {
                    try {
                        responseData = JSON.parse(dataMatch[1]);
                    } catch (e) {
                        logger.error(`[NexusProvider] Failed to parse SSE JSON: ${dataMatch[1]}`);
                    }
                }
            }

            if (responseData.error) {
                logger.error(`[NexusProvider] MCP Tool ${toolName} returned error: ${JSON.stringify(responseData.error)}`);
                throw new Error(responseData.error.message || 'MCP Tool Error');
            }

            // Extract the result text if it follows standard MCP tool output format
            const text = responseData.result?.content?.[0]?.text;
            if (typeof text === 'string') {
                return text;
            }

            return responseData;
        } catch (error: any) {
            const status = error.response?.status;
            const detail = error.response?.data ? JSON.stringify(error.response.data) : error.message;
            logger.error(`[NexusProvider] MCP ${toolName} failed at ${baseUrl}: [${status}] ${detail}`);
            throw error;
        }
    }
}
