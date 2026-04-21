import { db } from "../db";
import { logger } from "@/packages/core/agents/src/voltagent-config";

/**
 * LineageService: Responsible for "TRACE" and "AUDIT" stages of the OMOP pipeline.
 * Ensures every record in the gold schema is mathematically traceable to bronze staging.
 */
export class LineageService {
    /**
     * Traces any OMOP row back to its staging source and its mapping rationale.
     */
    async getLineage(
        targetTable: string, 
        targetId: number, 
        stagingTableName: string
    ): Promise<{ 
        gold_record: any; 
        source_staging: any; 
        mapping_audit: any; 
        lineage_verified: boolean 
    }> {
        logger.info(`[LineageService] Exploring lineage for ${targetTable} ID: ${targetId} back to: ${stagingTableName}`);

        try {
            // 1. Fetch Gold Record
            const idCol = targetTable.replace('omop_', '') + '_id';
            const goldResults = await db.query(`SELECT * FROM ${targetTable} WHERE ${idCol} = ?`, [targetId]) as any[];
            if (goldResults.length === 0) throw new Error(`[Lineage] Gold record ${targetId} not found in ${targetTable}`);
            const gold = goldResults[0];

            // 2. Fetch Staging (Bronze/Silver) Row
            const stagingId = gold.source_lineage_id;
            if (!stagingId) {
                logger.warn(`[Lineage] No staging ID found for record ${targetId} in ${targetTable}`);
            }
            
            const sourceRows = stagingId ? await db.query(`SELECT * FROM ${stagingTableName} WHERE internal_id = ?`, [stagingId]) as any[] : [];
            const source = sourceRows[0] || null;

            // 3. Fetch Mapping Audit (Rationale/Memory)
            // Heuristic for sourcing "original source value" used for the mapping
            const sourceValue = 
                gold.condition_source_value || 
                gold.measurement_source_value || 
                gold.procedure_source_value || 
                gold.observation_source_value || 
                gold.drug_source_value;

            const rationaleRows = await db.query(`
                SELECT * FROM concept_rationale 
                WHERE source_code = ? 
                AND (target_concept_id = ? OR target_concept_id = ?)
            `, [
                sourceValue, 
                gold.condition_concept_id || gold.measurement_concept_id || 0,
                gold.drug_concept_id || gold.procedure_concept_id || 0
            ]) as any[];
            
            const rationale = rationaleRows[0] || null;

            return {
                gold_record: gold,
                source_staging: source,
                mapping_audit: rationale,
                lineage_verified: !!(source && (rationale || !sourceValue)) // If no sourceValue, rationale might not exist
            };
        } catch (err: any) {
            logger.error(`[LineageService] Trace failed: ${err.message}`);
            throw err;
        }
    }
}

export const lineageService = new LineageService();
