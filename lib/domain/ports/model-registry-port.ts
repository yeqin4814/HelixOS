import { AIModelProps } from "../entities/ai-model";

/**
 * IModelRegistryPort
 *
 * Hexagonal Port: Interface for AI model discovery and retrieval.
 * Adapters can implement this against OpenMetadata, mock data, or any external registry.
 */
export interface IModelRegistryPort {
    /** Return all registered AI models. */
    getAll(filter?: { riskLevel?: string; status?: string }): Promise<AIModelProps[]>;

    /** Return a single model by ID, or undefined if not found. */
    getById(id: string): Promise<AIModelProps | undefined>;

    /** Return models matching a given objective. */
    getByObjective(objective: string): Promise<AIModelProps[]>;
}
