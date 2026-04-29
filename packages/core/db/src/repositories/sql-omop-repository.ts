import { IOmopRepository, StagingStats, ColumnProfile, MappingDecision } from "@helix/core-domain";
import { ExecuteResult, IDatabase } from "../types";
import { sanitizeStagingTableName } from "@/lib/etl/types";

export class SqlOmopRepository implements IOmopRepository {
    constructor(private db: IDatabase) {}

    async listStagingTables(): Promise<string[]> {
        const res = await this.db.query(`SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'upld_%'`);
        return res.map((r: any) => r.name);
    }

    async getStagingSchemaDetails(tableName: string): Promise<StagingStats> {
        const safeTableName = sanitizeStagingTableName(tableName);
        const existsRes = await this.db.query(`SELECT name FROM sqlite_master WHERE type='table' AND name=?`, [safeTableName]);

        if (existsRes.length === 0) throw new Error(`Staging table ${safeTableName} does not exist`);

        const colsRes = await this.db.query(`PRAGMA table_info("${safeTableName}")`);
        const columns = colsRes.map((r: any) => r.name);

        const countRes = await this.db.query(`SELECT COUNT(*) as count FROM "${safeTableName}"`);
        const rowCount = countRes.length > 0 ? Number(countRes[0].count) : 0;

        const sampleRes = await this.db.query(`SELECT * FROM "${safeTableName}" LIMIT 5`);

        return { tableName: safeTableName, rowCount, columns, sampleData: sampleRes };
    }

    async profileSourceTable(tableName: string): Promise<ColumnProfile[]> {
        // This usually calls IngestionService.profileSourceTable, but if we want to move it here:
        const { rowCount, columns } = await this.getStagingSchemaDetails(tableName);
        const profiles: ColumnProfile[] = [];

        for (const col of columns) {
            const nullRes = await this.db.query(`SELECT COUNT(*) as count FROM "${tableName}" WHERE "${col}" IS NULL OR "${col}" = ''`);
            const nullCount = Number(nullRes[0].count);
            
            const uniqueRes = await this.db.query(`SELECT COUNT(DISTINCT "${col}") as count FROM "${tableName}"`);
            const uniqueCount = Number(uniqueRes[0].count);

            const topRes = await this.db.query(`
                SELECT "${col}" as value, COUNT(*) as count 
                FROM "${tableName}" 
                GROUP BY "${col}" 
                ORDER BY count DESC 
                LIMIT 5
            `);

            profiles.push({
                columnName: col,
                dataType: 'varchar', // Simplified
                nullCount,
                nullPercentage: (nullCount / rowCount) * 100,
                uniqueCount,
                topValues: topRes.map((r: any) => ({ value: r.value, count: r.count }))
            });
        }

        return profiles;
    }

    async provisionTargetSchema(): Promise<{ success: boolean; tablesCreated: number }> {
        // Logic from ProvisioningService
        const tables = [
            'omop_person', 'omop_observation', 'omop_condition_occurrence', 
            'omop_drug_exposure', 'omop_measurement', 'omop_visit_occurrence',
            'concept_rationale'
        ];

        let created = 0;
        // Simplified provisioning - in real app this would use the full DDL
        for (const table of tables) {
             await this.db.execute(`CREATE TABLE IF NOT EXISTS ${table} (id INTEGER PRIMARY KEY AUTOINCREMENT)`);
             created++;
        }

        return { success: true, tablesCreated: created };
    }

    async saveSchemaMapping(tableName: string, mappings: MappingDecision[]): Promise<void> {
        const { upsertMemoryNode } = require("@/packages/core/agents/src/tools/unified-brain");
        await upsertMemoryNode.execute({
            content: `User-Approved Schema Mapping for ${tableName}: ${mappings.length} links established.`,
            type: 'SCHEMA_MAPPING',
            metadata: {
                source_table: tableName,
                mapping_json: JSON.stringify(mappings),
                source: 'OPERATIONS_LEAD_HITL'
            }
        }, {});
    }

    async getApprovedMappings(): Promise<Map<string, { id: number; domain: string }>> {
        const rationaleRows = await this.db.query(`
            SELECT source_code, target_concept_id, themis_domain_routing, confidence_score 
            FROM concept_rationale 
            WHERE hitl_status = 'APPROVED' OR confidence_score > 0.95
        `).catch(() => []) as Array<{ source_code: string; target_concept_id: number; themis_domain_routing: string }>;
        
        const conceptMap = new Map<string, { id: number; domain: string }>();
        rationaleRows.forEach(r => conceptMap.set(r.source_code, { id: r.target_concept_id, domain: r.themis_domain_routing }));
        return conceptMap;
    }
}
