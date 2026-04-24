/**
 * Nexus Provider (NeMo-Claw Bridge)
 *
 * Orchestrates secure, sandboxed agent execution via NVIDIA NeMo-Claw.
 * Communicates with remote medical and notebook MCP servers.
 */
import axios from 'axios';
import { logger } from "@/packages/core/agents/src/voltagent-config";
import { MCPClient } from './mcp-client';
import { RetrievalFusion } from './retrieval-fusion';
export class NexusProvider {
    constructor(config, medicalClient, notebookClient, fusion) {
        var _a, _b;
        this.useProxy = (_a = config === null || config === void 0 ? void 0 : config.useProxy) !== null && _a !== void 0 ? _a : true;
        this.mock = (_b = config === null || config === void 0 ? void 0 : config.mock) !== null && _b !== void 0 ? _b : false;
        // Dependency Injection with defaults
        this.medicalClient = medicalClient !== null && medicalClient !== void 0 ? medicalClient : new MCPClient(process.env.MEDICAL_MCP_URL || "https://medical.clinivisa.com/mcp");
        this.notebookClient = notebookClient !== null && notebookClient !== void 0 ? notebookClient : new MCPClient(process.env.OPEN_NOTEBOOK_MCP_URL || "https://notebook-mcp.clinivisa.com/mcp");
        this.fusion = fusion !== null && fusion !== void 0 ? fusion : new RetrievalFusion();
    }
    async request(method, endpoint, data) {
        if (this.mock) {
            const latency = Math.floor(Math.random() * 300) + 100;
            await new Promise(resolve => setTimeout(resolve, latency));
            if (endpoint.includes('/warmup'))
                return { status: 'ok' };
            if (endpoint.includes('/logs'))
                return [
                    { timestamp: new Date().toISOString(), message: "Container started" },
                    { timestamp: new Date().toISOString(), message: "Running blueprint: scientific-screener-v1" }
                ];
            return {
                id: `sbx_${Math.random().toString(36).substring(7)}`,
                status: 'provisioning',
                blueprint_id: (data === null || data === void 0 ? void 0 : data.blueprint_id) || 'default'
            };
        }
        if (this.useProxy) {
            const response = await axios({
                method: 'POST',
                url: '/api/nexus',
                data: { endpoint, data, method }
            });
            return response.data;
        }
        const baseUrl = process.env.NEXUS_BASE_URL || "http://100.102.193.58:8008/v1";
        const response = await axios({
            method,
            url: `${baseUrl}${endpoint}`,
            data
        });
        return response.data;
    }
    async provisionSandbox(blueprintRef) {
        try {
            const data = await this.request('POST', '/v1/sandboxes', {
                blueprint_id: blueprintRef,
            });
            return {
                sandboxId: data.id,
                status: 'provisioning',
                auditLogUrl: `/api/nexus?endpoint=/v1/sandboxes/${data.id}/logs`
            };
        }
        catch (error) {
            logger.error('[NexusProvider] Provisioning failed:', error);
            throw new Error('Failed to provision secure sandbox on Nexus host.');
        }
    }
    async getAuditLogs(sandboxId) {
        try {
            return await this.request('GET', `/v1/sandboxes/${sandboxId}/logs`);
        }
        catch (error) {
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
    async callMedicalTool(toolName, args) {
        if (this.mock)
            return this.mockToolCall(toolName, args);
        const res = await this.medicalClient.callTool(toolName, args);
        return JSON.stringify(res);
    }
    /**
     * Call the Open Notebook MCP server hosted on Nexus.
     */
    async callNotebookTool(toolName, args) {
        if (this.mock)
            return this.mockToolCall(toolName, args);
        const res = await this.notebookClient.callTool(toolName, args);
        return JSON.stringify(res);
    }
    /**
     * Executes the "Triple Retrieval Pattern" (BM25 + Vector + Knowledge Graph).
     */
    async tripleSearch(query, limit = 10) {
        var _a;
        logger.info(`[NexusProvider] Executing Triple Search: ${query}`);
        try {
            const [vectorRes, keywordRes, graphRes] = await Promise.all([
                this.callNotebookTool('vector_search', { query, limit }),
                this.callNotebookTool('keyword_search', { query, limit }),
                this.callNotebookTool('graph_search', { query, limit })
            ]);
            const parse = (resStr) => {
                var _a;
                try {
                    const parsed = JSON.parse(resStr);
                    return parsed.findings || ((_a = parsed.data) === null || _a === void 0 ? void 0 : _a.findings) || [];
                }
                catch (e) {
                    return [];
                }
            };
            return this.fusion.fuse([
                parse(vectorRes),
                parse(keywordRes),
                parse(graphRes)
            ]);
        }
        catch (error) {
            logger.error(`[NexusProvider] Triple Search failed: ${error}`);
            const fallback = await this.callNotebookTool('oracle_search', { query, limit });
            try {
                const parsed = JSON.parse(fallback);
                return parsed.findings || ((_a = parsed.data) === null || _a === void 0 ? void 0 : _a.findings) || [];
            }
            catch (e) {
                return [];
            }
        }
    }
    mockToolCall(toolName, args) {
        let mockResult = { success: true, data: {} };
        if (toolName === 'create_notebook') {
            const newNotebook = {
                id: `nb_${Math.random().toString(36).substring(7)}`,
                name: args.title || 'Untitled',
                findings: [],
                createdAt: new Date()
            };
            NexusProvider.mockState.notebooks.push(newNotebook);
            mockResult = { success: true, data: newNotebook };
        }
        else if (toolName === 'list_notebooks') {
            mockResult = { success: true, data: NexusProvider.mockState.notebooks };
        }
        else if (toolName === 'get_notebook') {
            const nb = NexusProvider.mockState.notebooks.find((n) => n.id === args.notebook_id) || NexusProvider.mockState.notebooks[0];
            mockResult = { success: true, data: nb };
        }
        else if (toolName === 'create_note') {
            const newNote = {
                id: `nt_${Math.random().toString(36).substring(7)}`,
                title: args.title,
                content: args.content,
                notebook_id: args.notebook_id
            };
            NexusProvider.mockState.notes.push(newNote);
            const nb = NexusProvider.mockState.notebooks.find((n) => n.id === args.notebook_id);
            if (nb) {
                if (!nb.findings)
                    nb.findings = [];
                nb.findings.push(newNote);
            }
            mockResult = { success: true, data: newNote };
        }
        return JSON.stringify(mockResult);
    }
}
// Static mock storage for persistence across provider instances
NexusProvider.mockState = {
    notebooks: [
        { id: 'nb_demo_1', name: 'Cardiology Review', findings: [] },
        { id: 'nb_demo_2', name: 'Oncology Insights', findings: [] }
    ],
    notes: []
};
/** Singleton instance for server-side use */
export const nexus = new NexusProvider({
    mock: process.env.NODE_ENV === 'development' && !process.env.OPEN_NOTEBOOK_MCP_URL
});
//# sourceMappingURL=nexus-provider.js.map