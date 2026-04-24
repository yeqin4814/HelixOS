export interface MCPResponse {
    success: boolean;
    data?: any;
    error?: string;
    status?: number;
}
export declare class MCPClient {
    private host;
    constructor(host: string);
    callTool(toolName: string, args: any): Promise<MCPResponse>;
    private normalizeResponse;
}
//# sourceMappingURL=mcp-client.d.ts.map