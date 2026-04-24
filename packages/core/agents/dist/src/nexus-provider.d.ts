import { AgentResponse } from './types';
import { AgentBlueprint, AgentBlueprintSchema, NexusPolicy, NexusPolicySchema } from './nexus-types';
import { NexusRegistry } from './nexus-registry';
import { NexusExecutor } from './nexus-executor';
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
export declare class NexusProvider {
    private registry;
    private executor;
    constructor(registry: NexusRegistry, executor: NexusExecutor);
    /**
     * Registers a blueprint into the sovereign agent mesh.
     */
    registerBlueprint(blueprint: AgentBlueprint): void;
    /**
     * Retrieves an agent blueprint by ID.
     */
    getBlueprint(blueprintId: string): AgentBlueprint | undefined;
    /**
     * Provisions and executes an agent based on its blueprint.
     */
    executeAgent(blueprintId: string, task: string): Promise<AgentResponse>;
    private request;
    /**
     * Provision a new NeMo-Claw sandbox on the remote host.
     */
    provisionSandbox(blueprintRef: string): Promise<SandboxResult>;
    /**
     * Get audit logs for a specific sandbox.
     */
    getAuditLogs(sandboxId: string): Promise<any>;
    /**
     * Warmup the nexus host.
     */
    warmUp(): Promise<void>;
    /**
     * Call the Medical MCP server hosted on Nexus.
     * Provides access to authoritative medical data sources.
     */
    callMedicalTool(toolName: string, args: any): Promise<any>;
}
export declare const nexus: NexusProvider;
//# sourceMappingURL=nexus-provider.d.ts.map