import { AgentResponse } from './types';
import { NexusRegistry } from './nexus-registry';
/**
 * Nexus Executor
 * The "Service Provider" pattern for secure agent execution. Enforces constraints natively.
 */
export declare class NexusExecutor {
    private registry;
    constructor(registry: NexusRegistry);
    /**
     * Provision and execute an agent based on its blueprint.
     */
    executeAgent(blueprintId: string, task: string): Promise<AgentResponse>;
    private validatePolicy;
    /**
     * Negotiates the security mode based on task sensitivity.
     */
    private negotiateSecurityMode;
    private streamPolicyLogs;
}
//# sourceMappingURL=nexus-executor.d.ts.map