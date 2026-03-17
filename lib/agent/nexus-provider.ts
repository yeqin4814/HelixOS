/**
 * Nexus Provider (NeMo-Claw Bridge)
 * 
 * Orchestrates secure, sandboxed agent execution via NVIDIA NeMo-Claw.
 * Communicates with the remote Linux host (100.102.193.58) via Cloudflare Tunnel.
 */

import axios from 'axios';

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

    constructor(config?: { useProxy?: boolean }) {
        this.useProxy = config?.useProxy ?? true;
    }

    private async request(method: 'GET' | 'POST', endpoint: string, data?: any) {
        if (this.useProxy) {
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
}
