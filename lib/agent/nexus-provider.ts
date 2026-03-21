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
     * Call the Medical MCP server hosted on Nexus.
     * Provides access to authoritative medical data sources.
     */
    async callMedicalTool(toolName: string, args: any) {
        logger.info(`[NexusProvider] Calling Medical MCP Tool: ${toolName}`);
        try {
            const baseUrl = process.env.MEDICAL_MCP_URL || "https://medical.clinivisa.com/mcp";
            const response = await axios({
                method: 'POST',
                url: baseUrl,
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json, text/event-stream'
                },
                data: {
                    jsonrpc: '2.0',
                    method: 'tools/call',
                    params: { name: toolName, arguments: args },
                    id: Date.now()
                }
            });
            return response.data;
        } catch (error) {
            logger.error(`[NexusProvider] Medical Tool ${toolName} failed: ${error}`);
            throw error;
        }
    }
}
