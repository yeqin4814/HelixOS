import axios from 'axios';
import { AgentBlueprintSchema, NexusPolicySchema } from './nexus-types';
import { NexusRegistry } from './nexus-registry';
import { NexusExecutor } from './nexus-executor';
import { logger } from './voltagent-config';
export { AgentBlueprintSchema, NexusPolicySchema };
/**
 * Nexus Provider (Facade Pattern)
 * Wraps the decoupled Registry and Executor to maintain the legacy API
 * while allowing proper dependency injection.
 */
export class NexusProvider {
    constructor(registry, executor) {
        this.registry = registry;
        this.executor = executor;
    }
    /**
     * Registers a blueprint into the sovereign agent mesh.
     */
    registerBlueprint(blueprint) {
        this.registry.registerBlueprint(blueprint);
    }
    /**
     * Retrieves an agent blueprint by ID.
     */
    getBlueprint(blueprintId) {
        return this.registry.getBlueprint(blueprintId);
    }
    /**
     * Provisions and executes an agent based on its blueprint.
     */
    async executeAgent(blueprintId, task) {
        return await this.executor.executeAgent(blueprintId, task);
    }
    async request(method, endpoint, data) {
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
            console.error('[NexusProvider] Provisioning failed:', error);
            throw new Error('Failed to provision secure sandbox on Nexus host.');
        }
    }
    /**
     * Get audit logs for a specific sandbox.
     */
    async getAuditLogs(sandboxId) {
        try {
            return await this.request('GET', `/v1/sandboxes/${sandboxId}/logs`);
        }
        catch (error) {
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
    async callMedicalTool(toolName, args) {
        logger.info(`[NexusProvider] Calling Medical MCP Tool: ${toolName}`);
        try {
            const baseUrl = process.env.MEDICAL_MCP_URL || "https://medical.clinivisa.com/mcp";
            const response = await axios({
                method: 'POST',
                url: baseUrl,
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json, text/event-stream' // Crucial for medical-mcp
                },
                data: {
                    jsonrpc: '2.0',
                    method: 'tools/call',
                    params: { name: toolName, arguments: args },
                    id: Date.now()
                }
            });
            return response.data;
        }
        catch (error) {
            logger.error(`[NexusProvider] Medical Tool ${toolName} failed: ${error}`);
            throw error;
        }
    }
}
// Maintain global singleton for legacy compatibility
const defaultRegistry = new NexusRegistry();
const defaultExecutor = new NexusExecutor(defaultRegistry);
export const nexus = new NexusProvider(defaultRegistry, defaultExecutor);
//# sourceMappingURL=nexus-provider.js.map