/**
 * SchemaDiscoveryService (The Crawler Loop)
 *
 * Automatically scans the physical database schema and uses
 * The Crawler (Search Agent) to map it to the Semantic Ontology.
 */
export declare class SchemaDiscoveryService {
    static runDiscoveryLoop(): Promise<{
        success: boolean;
        tableCount: number;
    }>;
}
//# sourceMappingURL=SchemaDiscoveryService.d.ts.map