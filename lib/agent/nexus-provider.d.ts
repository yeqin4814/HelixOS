/**
 * Nexus Provider (NeMo-Claw Bridge)
 *
 * Orchestrates secure, sandboxed agent execution via NVIDIA NeMo-Claw.
 * Communicates with remote medical and notebook MCP servers.
 */
import { MCPClient } from './mcp-client';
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
export declare class NexusProvider {
    private useProxy;
    private mock;
    private medicalClient;
    private notebookClient;
    private fusion;
    private static mockState;
    constructor(config?: NexusConfig, medicalClient?: MCPClient, notebookClient?: MCPClient, fusion?: RetrievalFusion);
    private request;
    provisionSandbox(blueprintRef: string): Promise<SandboxResult>;
    getAuditLogs(sandboxId: string): Promise<any>;
    warmUp(): Promise<void>;
    /**
     * Call the Medical MCP server hosted on Nexus.
     */
    callMedicalTool(toolName: string, args: any): Promise<string>;
    /**
     * Call the Open Notebook MCP server hosted on Nexus.
     */
    callNotebookTool(toolName: string, args: any): Promise<string>;
    /**
     * Executes the "Triple Retrieval Pattern" (BM25 + Vector + Knowledge Graph).
     */
    tripleSearch(query: string, limit?: number): Promise<any>;
    private mockToolCall;
}
/** Singleton instance for server-side use */
export declare const nexus: NexusProvider;
//# sourceMappingURL=nexus-provider.d.ts.map