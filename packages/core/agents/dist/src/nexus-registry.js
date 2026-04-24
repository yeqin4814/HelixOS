import { AgentBlueprintSchema } from './nexus-types';
import { logger } from './voltagent-config';
/**
 * Nexus Registry
 * The "Information Holder" for sovereign agent definitions.
 */
export class NexusRegistry {
    constructor() {
        this.registry = new Map();
    }
    /**
     * Registers a blueprint into the sovereign agent mesh.
     */
    registerBlueprint(blueprint) {
        const validated = AgentBlueprintSchema.parse(blueprint);
        this.registry.set(validated.blueprint_id, validated);
        logger.info(`[NEXUS] Registered Blueprint: ${validated.blueprint_id} (v${validated.version})`);
    }
    /**
     * Retrieves an agent blueprint by ID.
     */
    getBlueprint(blueprintId) {
        return this.registry.get(blueprintId);
    }
}
//# sourceMappingURL=nexus-registry.js.map