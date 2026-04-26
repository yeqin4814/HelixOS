/**
 * Nexus Provider (NeMo-Claw Bridge)
 * 
 * Orchestrates secure, sandboxed agent execution via NVIDIA NeMo-Claw.
 * Communicates with remote medical and notebook MCP servers.
 */

import { logger } from "@/packages/core/agents/src/voltagent-config";
import { MCPClient, MCPResponse } from './mcp-client';
import { RetrievalFusion } from './retrieval-fusion';

export interface NexusConfig {
    useProxy?: boolean;
    mock?: boolean;
}

export interface SandboxResult {
    sandboxId: string;
    status: 'provisioning' | 'ready' | 'failed';
    auditLogUrl?: string;
}

export class NexusProvider {
    private useProxy: boolean;
    private mock: boolean;
    private medicalClient: MCPClient;
    private notebookClient: MCPClient;
    private fusion: RetrievalFusion;

    // Static mock storage for persistence across provider instances
    private static mockState = {
        notebooks: [
            { id: 'nb_demo_1', name: 'Cardiology Review', findings: [] as any[] },
            { id: 'nb_demo_2', name: 'Oncology Insights', findings: [] as any[] }
        ],
        notes: [] as any[]
    };

    constructor(
        config?: NexusConfig,
        medicalClient?: MCPClient,
        notebookClient?: MCPClient,
        fusion?: RetrievalFusion
    ) {
        this.useProxy = config?.useProxy ?? true;
        this.mock = config?.mock ?? false;
        
        // Dependency Injection with defaults
        this.medicalClient = medicalClient ?? new MCPClient(process.env.MEDICAL_MCP_URL || "https://medical.clinivisa.com/mcp");
        this.notebookClient = notebookClient ?? new MCPClient(process.env.OPEN_NOTEBOOK_MCP_URL || "https://notebook-mcp.clinivisa.com/mcp");
        this.fusion = fusion ?? new RetrievalFusion();
    }

    private async request<T = any>(method: 'GET' | 'POST', endpoint: string, data?: unknown): Promise<T> {
        if (this.mock) {
            const latency = Math.floor(Math.random() * 300) + 100;
            await new Promise(resolve => setTimeout(resolve, latency));
            
            if (endpoint.includes('/warmup')) return { status: 'ok' } as T;
            if (endpoint.includes('/logs')) return [
                { timestamp: new Date().toISOString(), message: "Container started" },
                { timestamp: new Date().toISOString(), message: "Running blueprint: scientific-screener-v1" }
            ] as T;
            
            return {
                id: `sbx_${Math.random().toString(36).substring(7)}`,
                status: 'provisioning',
                blueprint_id: (data as any)?.blueprint_id || 'default'
            } as T;
        }

        const baseUrl = this.useProxy ? "" : (process.env.NEXUS_BASE_URL || "http://100.102.193.58:8008/v1");
        const url = this.useProxy ? '/api/nexus' : `${baseUrl}${endpoint}`;
        
        const body = this.useProxy 
            ? JSON.stringify({ endpoint, data, method })
            : (data ? JSON.stringify(data) : undefined);

        const response = await fetch(url, {
            method: 'POST', // Proxy expects POST always, Direct depends on method
            headers: {
                'Content-Type': 'application/json',
            },
            body
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Nexus Request Failed: ${response.status} - ${errorText}`);
        }

        return response.json() as Promise<T>;
    }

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
            logger.error('[NexusProvider] Provisioning failed:', error);
            throw new Error('Failed to provision secure sandbox on Nexus host.');
        }
    }

    async getAuditLogs(sandboxId: string) {
        try {
            return await this.request('GET', `/v1/sandboxes/${sandboxId}/logs`);
        } catch (error) {
            logger.error('[NexusProvider] Failed to fetch audit logs:', error);
            return [];
        }
    }

    async warmUp() {
        await this.request('POST', '/v1/host/warmup');
    }

    /**
     * Call the Medical MCP server hosted on Nexus.
     */
    async callMedicalTool(toolName: string, args: any): Promise<string> {
        if (this.mock) return this.mockToolCall(toolName, args);
        const res = await this.medicalClient.callTool(toolName, args);
        return JSON.stringify(res);
    }

    /**
     * Call the Open Notebook MCP server hosted on Nexus.
     */
    async callNotebookTool(toolName: string, args: any): Promise<string> {
        if (this.mock) return this.mockToolCall(toolName, args);
        const res = await this.notebookClient.callTool(toolName, args);
        return JSON.stringify(res);
    }

    /**
     * Call the Wiki Compiler MCP server hosted on Nexus.
     */
    async callWikiCompilerTool(toolName: string, args: any): Promise<string> {
        if (this.mock) return this.mockToolCall(toolName, args);
        // Assuming it's currently part of the notebook MCP or similar architecture
        const res = await this.notebookClient.callTool(toolName, args);
        return JSON.stringify(res);
    }

    /**
     * Executes the "Triple Retrieval Pattern" (BM25 + Vector + Knowledge Graph).
     */
    async tripleSearch(query: string, limit: number = 10) {
        logger.info(`[NexusProvider] Executing Triple Search: ${query}`);
        
        try {
            const [vectorRes, keywordRes, graphRes] = await Promise.all([
                this.callNotebookTool('vector_search', { query, limit }),
                this.callNotebookTool('keyword_search', { query, limit }),
                this.callNotebookTool('graph_search', { query, limit })
            ]);

            const parse = (resStr: string) => {
                try {
                    const parsed = JSON.parse(resStr);
                    return parsed.findings || parsed.data?.findings || [];
                } catch (e) {
                    return [];
                }
            };

            return this.fusion.fuse([
                parse(vectorRes),
                parse(keywordRes),
                parse(graphRes)
            ]);
            
        } catch (error) {
            logger.error(`[NexusProvider] Triple Search failed: ${error}`);
            const fallback = await this.callNotebookTool('oracle_search', { query, limit });
            try {
                const parsed = JSON.parse(fallback);
                return parsed.findings || parsed.data?.findings || [];
            } catch (e) {
                return [];
            }
        }
    }

    private mockToolCall(toolName: string, args: any): string {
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
            const nb = NexusProvider.mockState.notebooks.find((n: any) => n.id === args.notebook_id) || NexusProvider.mockState.notebooks[0];
            mockResult = { success: true, data: nb };
        } else if (toolName === 'create_note') {
            const newNote = { 
                id: `nt_${Math.random().toString(36).substring(7)}`, 
                title: args.title,
                content: args.content,
                notebook_id: args.notebook_id
            };
            NexusProvider.mockState.notes.push(newNote);
            const nb = NexusProvider.mockState.notebooks.find((n: any) => n.id === args.notebook_id);
            if (nb) {
                if (!nb.findings) nb.findings = [];
                (nb as any).findings.push(newNote);
            }
            mockResult = { success: true, data: newNote };
        }
        
        return JSON.stringify(mockResult);
    }
}

/** Singleton instance for server-side use */
export const nexus = new NexusProvider({
    mock: process.env.NODE_ENV === 'development' && !process.env.OPEN_NOTEBOOK_MCP_URL
});
