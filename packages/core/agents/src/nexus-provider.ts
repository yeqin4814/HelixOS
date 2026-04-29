import axios from 'axios';
import { AgentResponse } from './types';
import { resolveLocalUrl } from './blackwell-optimize';
import { AgentBlueprint, AgentBlueprintSchema, NexusPolicy, NexusPolicySchema } from './nexus-types';
import { NexusRegistry } from './nexus-registry';
import { NexusExecutor } from './nexus-executor';
import { logger } from './voltagent-config';

// Re-export for backwards compatibility
export type { AgentBlueprint, NexusPolicy };
export { AgentBlueprintSchema, NexusPolicySchema };

export interface SandboxResult {
    sandboxId: string;
    status: 'provisioning' | 'ready' | 'failed';
    auditLogUrl?: string;
}

/**
 * Nexus Provider (Facade Pattern)
 * Wraps the decoupled Registry and Executor to maintain the legacy API
 * while allowing proper dependency injection.
 */
export class NexusProvider {
    constructor(
        private registry: NexusRegistry, 
        private executor: NexusExecutor
    ) {}

    /**
     * Registers a blueprint into the sovereign agent mesh.
     */
    registerBlueprint(blueprint: AgentBlueprint): void {
        this.registry.registerBlueprint(blueprint);
    }

    /**
     * Retrieves an agent blueprint by ID.
     */
    getBlueprint(blueprintId: string): AgentBlueprint | undefined {
        return this.registry.getBlueprint(blueprintId);
    }

    /**
     * Provisions and executes an agent based on its blueprint.
     */
    async executeAgent(blueprintId: string, task: string): Promise<AgentResponse> {
        return await this.executor.executeAgent(blueprintId, task);
    }

    private async request(method: 'GET' | 'POST', endpoint: string, data?: any) {
        // Direct call (if needed for some reason, e.g. server-side)
        const baseUrl = resolveLocalUrl(process.env.NEXUS_BASE_URL || "https://nexus.clinivisa.com");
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
            const baseUrl = resolveLocalUrl(process.env.MEDICAL_MCP_URL || "https://medical.clinivisa.com/mcp");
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
        } catch (error) {
            logger.error(`[NexusProvider] Medical Tool ${toolName} failed: ${error}`);
            throw error;
        }
    }
}

// Maintain global singleton for legacy compatibility
const defaultRegistry = new NexusRegistry();
const defaultExecutor = new NexusExecutor(defaultRegistry);

export const nexus = new NexusProvider(defaultRegistry, defaultExecutor);
