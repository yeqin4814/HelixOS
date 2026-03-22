import { AgentResponse } from './types';
import { AgentBlueprint, AgentBlueprintSchema, NexusPolicy, NexusPolicySchema } from './nexus-types';
import { NexusRegistry } from './nexus-registry';
import { NexusExecutor } from './nexus-executor';

// Re-export for backwards compatibility
export type { AgentBlueprint, NexusPolicy };
export { AgentBlueprintSchema, NexusPolicySchema };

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
}

// Maintain global singleton for legacy compatibility
const defaultRegistry = new NexusRegistry();
const defaultExecutor = new NexusExecutor(defaultRegistry);

export const nexus = new NexusProvider(defaultRegistry, defaultExecutor);
