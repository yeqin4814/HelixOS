import axios from 'axios';
import { logger } from "@/packages/core/agents/src/voltagent-config";
export class MCPClient {
    constructor(host) {
        this.host = host;
    }
    async callTool(toolName, args) {
        var _a, _b, _c, _d;
        logger.info(`[MCPClient] Calling Tool: ${toolName} at ${this.host}`);
        try {
            // MCP session initiation (SSE)
            const initResponse = await axios({
                method: 'GET',
                url: this.host,
                headers: { 'Accept': 'text/event-stream' },
                timeout: 3000,
                validateStatus: (_) => true
            }).catch(() => ({ headers: {} }));
            const sessionId = ((_a = initResponse.headers) === null || _a === void 0 ? void 0 : _a['mcp-session-id']) || ((_b = initResponse.headers) === null || _b === void 0 ? void 0 : _b['session-id']);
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
                    try {
                        responseData = JSON.parse(dataMatch[1]);
                    }
                    catch (e) { }
                }
            }
            return this.normalizeResponse(responseData);
        }
        catch (error) {
            const status = (_c = error.response) === null || _c === void 0 ? void 0 : _c.status;
            const detail = ((_d = error.response) === null || _d === void 0 ? void 0 : _d.data) ? JSON.stringify(error.response.data) : error.message;
            logger.error(`[MCPClient] Tool ${toolName} failed: [${status}] ${detail}`);
            return {
                success: false,
                error: detail,
                status
            };
        }
    }
    normalizeResponse(responseData) {
        var _a, _b, _c, _d;
        if (responseData.error) {
            return {
                success: false,
                error: typeof responseData.error === 'string' ? responseData.error : (responseData.error.message || 'Unknown MCP Error')
            };
        }
        if (responseData.result && responseData.result.content) {
            const text = (_a = responseData.result.content[0]) === null || _a === void 0 ? void 0 : _a.text;
            if (typeof text === 'string') {
                try {
                    const parsed = JSON.parse(text);
                    if (parsed && typeof parsed === 'object') {
                        return Object.assign({ success: true, data: parsed.data || parsed.results || parsed }, parsed);
                    }
                }
                catch (e) {
                    return { success: true, data: text };
                }
            }
            return { success: true, data: responseData.result.content };
        }
        const result = (_b = responseData.result) !== null && _b !== void 0 ? _b : responseData;
        if (result && typeof result === 'object' && ('success' in result || 'data' in result)) {
            return Object.assign({ success: (_c = result.success) !== null && _c !== void 0 ? _c : true, data: (_d = result.data) !== null && _d !== void 0 ? _d : result }, result);
        }
        return { success: true, data: result };
    }
}
//# sourceMappingURL=mcp-client.js.map