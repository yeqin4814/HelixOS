import { AgentBlueprint, AgentBlueprintSchema } from './nexus-types';
import { logger } from './voltagent-config';

/**
 * Nexus Registry
 * The "Information Holder" for sovereign agent definitions.
 */
export class NexusRegistry {
    private registry: Map<string, AgentBlueprint> = new Map();

    /**
     * Registers a blueprint into the sovereign agent mesh.
     */
    registerBlueprint(blueprint: AgentBlueprint): void {
        const validated = AgentBlueprintSchema.parse(blueprint);
        this.registry.set(validated.blueprint_id, validated);
        logger.info(`[NEXUS] Registered Blueprint: ${validated.blueprint_id} (v${validated.version})`);
    }

    /**
     * Retrieves an agent blueprint by ID.
     */
    getBlueprint(blueprintId: string): AgentBlueprint | undefined {
        return this.registry.get(blueprintId);
    }
}
