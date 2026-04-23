import axios from 'axios';
import { logger } from "@/packages/core/agents/src/voltagent-config";

export interface MCPResponse {
    success: boolean;
    data?: any;
    error?: string;
    status?: number;
}

export class MCPClient {
    constructor(private host: string) {}

    async callTool(toolName: string, args: any): Promise<MCPResponse> {
        logger.info(`[MCPClient] Calling Tool: ${toolName} at ${this.host}`);
        
        try {
            // MCP session initiation (SSE)
            const initResponse = await axios({
                method: 'GET',
                url: this.host,
                headers: { 'Accept': 'text/event-stream' },
                timeout: 3000,
                validateStatus: (_) => true
            }).catch(() => ({ headers: {} } as any));

            const sessionId = initResponse.headers?.['mcp-session-id'] || initResponse.headers?.['session-id'];
            const postUrl = sessionId ? `${this.host}?sessionId=${sessionId}` : this.host;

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
            logger.error(`[MCPClient] Tool ${toolName} failed: [${status}] ${detail}`);
            return {
                success: false,
                error: detail,
                status
            };
        }
    }

    private normalizeResponse(responseData: any): MCPResponse {
        if (responseData.error) {
            return {
                success: false,
                error: typeof responseData.error === 'string' ? responseData.error : (responseData.error.message || 'Unknown MCP Error')
            };
        }

        if (responseData.result && responseData.result.content) {
            const text = responseData.result.content[0]?.text;
            if (typeof text === 'string') {
                try {
                    const parsed = JSON.parse(text);
                    if (parsed && typeof parsed === 'object') {
                        return {
                            success: true,
                            data: parsed.data || parsed.results || parsed,
                            ...parsed
                        };
                    }
                } catch (e) {
                    return { success: true, data: text };
                }
            }
            return { success: true, data: responseData.result.content };
        }

        const result = responseData.result ?? responseData;
        if (result && typeof result === 'object' && ('success' in result || 'data' in result)) {
            return {
                success: result.success ?? true,
                data: result.data ?? result,
                ...result
            };
        }

        return { success: true, data: result };
    }
}
