import { db } from "@/lib/db";
import { saveEntityDefinition, saveFieldDefinition } from "./semantic/data";
import { searchPlatformOrchestrator } from "./search/search-orchestrator";
import { logger } from "./voltagent-config";
import { FieldDefinition } from "@/lib/domain/semantic-types";

/**
 * SchemaDiscoveryService (The Crawler Loop)
 * 
 * Automatically scans the physical database schema and uses 
 * The Crawler (Search Agent) to map it to the Semantic Ontology.
 */
export class SchemaDiscoveryService {

    static async runDiscoveryLoop() {
        logger.info("[Crawler Loop] Starting autonomous schema discovery...");

        try {
            // 1. Get physical tables from LibSQL/SQLite
            const tables = await db.query(`
                SELECT name FROM sqlite_master 
                WHERE type='table' 
                AND name NOT LIKE 'sqlite_%'
                AND name NOT IN ('context_nodes', 'semantic_models', 'memory_fragments', 'easl_audit_logs', 'entity_definitions', 'field_definitions')
            `);

            for (const table of tables as any[]) {
                const tableName = table.name as string;
                logger.info(`[Crawler Loop] Analyzing table: ${tableName}`);

                // 2. Delegate to The Crawler for semantic mapping
                const discoveryRequest = `Analyze the schema for table '${tableName}' and provide a semantic definition including its domain and primary business purpose.`;
                const result = await searchPlatformOrchestrator.generateText(discoveryRequest);

                // 3. Extract columns for field definitions
                const columns = await db.query(`PRAGMA table_info(${tableName})`);

                // 4. Persistence in "Pending" state for Admin Approval
                await saveEntityDefinition({
                    id: tableName,
                    apiName: tableName,
                    name: tableName.replace(/_/g, ' ').toUpperCase(),
                    description: result.text,
                    sourceTable: tableName,
                    primaryKey: (columns.find((c: any) => c.pk === 1)?.name || 'id') as string,
                    status: 'Experimental' as any, // 'Experimental' is a valid EndorsementStatus
                    domain: 'Discovered',
                    tags: ['AutonomousDiscovery'],
                    metadata: { discoveryTimestamp: new Date().toISOString() }
                });

                for (const col of columns as any[]) {
                    await saveFieldDefinition({
                        id: crypto.randomUUID(),
                        entityId: tableName,
                        apiName: col.name,
                        name: col.name.replace(/_/g, ' '),
                        dataType: col.type,
                        nullable: col.notnull === 0,
                        isPii: false,
                        description: `Automatically discovered field ${col.name}`
                    } as FieldDefinition);
                }
            }

            logger.info("[Crawler Loop] Discovery cycle complete.");
            return { success: true, tableCount: tables.length };
        } catch (error) {
            logger.error(`[Crawler Loop] Discovery failed: ${error}`);
            throw error;
        }
    }
}
