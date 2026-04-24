export interface SemanticMapping {
    businessEntity: string;
    domain: string;
    tags: string[];
    lineageHints: string[];
    description: string;
}
/**
 * The Semantic Architect: Context Mapping
 * Responsibilities:
 * 1. Map technical schema to business entities
 * 2. Infer data domain
 * 3. Generate enriched metadata descriptions
 */
export declare function runSemanticMapping(tableName: string, columns: string[]): Promise<SemanticMapping>;
//# sourceMappingURL=semantic-architect-agent.d.ts.map