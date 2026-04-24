import { AgentBlueprint } from './nexus-types';
/**
 * Nexus Registry
 * The "Information Holder" for sovereign agent definitions.
 */
export declare class NexusRegistry {
    private registry;
    /**
     * Registers a blueprint into the sovereign agent mesh.
     */
    registerBlueprint(blueprint: AgentBlueprint): void;
    /**
     * Retrieves an agent blueprint by ID.
     */
    getBlueprint(blueprintId: string): AgentBlueprint | undefined;
}
//# sourceMappingURL=nexus-registry.d.ts.map