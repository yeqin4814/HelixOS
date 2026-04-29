import { db } from "../db";
import { logger } from "@/packages/core/agents/src/voltagent-config";
import { GroundedMappingResult, StagingStats } from "@helix/core-domain";
import { TerminologyService } from "../adapters/omop/terminology-service";
import { AthenaCredentials } from "../adapters/athena";

/**
 * ClinicalMapper: Responsible for the "MAP" stage of the OMOP pipeline.
 * satisfies US-001 (Athena RAG loop for local clinical codes).
 * Encapsulates the terminology grounding and memory reinforcement.
 */
export class ClinicalMapper {
    private terminology: TerminologyService;

    constructor(terminology?: TerminologyService) {
        this.terminology = terminology || new TerminologyService();
    }

    /**
     * Map a single source value using the RAG loop.
     */
    async mapSourceValue(
        sourceValue: string,
        sourceContext: string,
        athenaCreds: AthenaCredentials,
        domainId?: string
    ): Promise<GroundedMappingResult> {
        logger.info(`[ClinicalMapper] Mapping source value: ${sourceValue} (${sourceContext})`);
        return await this.terminology.mapSourceValueToStandardConcept(
            sourceValue,
            sourceContext,
            athenaCreds,
            domainId
        );
    }

    /**
     * HitL: Save approved mappings into the concept_rationale table for future reinforcement.
     */
    async bulkApproveAndCommit(mappings: GroundedMappingResult[], user: string): Promise<void> {
        logger.info(`[ClinicalMapper] Committing ${mappings.length} approved mappings by ${user}`);
        
        try {
            await this.ensureRationaleSchema();

            for (const m of mappings) {
                if (!m.proposed_concept_id) continue;

                await db.execute(`
                    INSERT INTO concept_rationale (
                        source_code, source_table, source_column, 
                        target_concept_id, target_concept_name, 
                        confidence_score, llm_rationale, hitl_status, 
                        approved_by, approved_at, themis_domain_routing
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?)
                `, [
                    m.source_value, m.source_table || '', m.source_column || '',
                    m.proposed_concept_id, m.proposed_concept_name || '',
                    m.confidence_score || 0, m.llm_rationale || '', 'APPROVED',
                    user, m.domain_id || 'Observation'
                ]);
            }
        } catch (err: any) {
            logger.error(`[ClinicalMapper] Failed to commit mappings: ${err.message}`);
            throw err;
        }
    }

    /**
     * Ensures the persistence schema for rationale/memory exists.
     */
    private async ensureRationaleSchema(): Promise<void> {
        await db.execute(`CREATE TABLE IF NOT EXISTS concept_rationale (
            rationale_id INTEGER PRIMARY KEY AUTOINCREMENT,
            source_code TEXT,
            source_table TEXT,
            source_column TEXT,
            target_concept_id INTEGER,
            target_concept_name TEXT,
            confidence_score REAL,
            hitl_status TEXT,
            approved_by TEXT,
            approved_at DATETIME,
            llm_rationale TEXT,
            themis_domain_routing TEXT
        )`);

        // Migration check for missing columns
        const info = await db.query(`PRAGMA table_info(concept_rationale)`) as any[];
        const cols = info.map(c => c.name);
        
        if (!cols.includes('source_table')) {
            await db.execute(`ALTER TABLE concept_rationale ADD COLUMN source_table TEXT`);
        }
        if (!cols.includes('source_column')) {
            await db.execute(`ALTER TABLE concept_rationale ADD COLUMN source_column TEXT`);
        }
    }
}

export const clinicalMapper = new ClinicalMapper();
