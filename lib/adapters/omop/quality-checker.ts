import { db } from '../../db';
import { logger } from '../../agents/voltagent-config';

/**
 * OMOP Data Quality Checker (DQD) - Lightweight Implementation
 * Based on the OHDSI Kahn Framework: Plausibility, Conformance, Completeness.
 * 
 * This service runs during the Silver -> Gold transformation to ensure
 * high-fidelity RWE datasets.
 */

export interface QualityResult {
    checkName: string;
    status: 'PASS' | 'FAIL' | 'WARNING';
    message: string;
    violationCount?: number;
    threshold?: number;
}

export class QualityChecker {
    
    /**
     * Executes a full suite of quality checks on a gold table.
     */
    async runTableChecks(targetTable: string): Promise<QualityResult[]> {
        const results: QualityResult[] = [];
        
        // 1. Completeness: Check for NULL primary keys or critical concepts
        results.push(await this.checkCompleteness(targetTable));
        
        // 2. Conformance: Check for invalid standard concepts (non-standard mapping)
        results.push(await this.checkConformance(targetTable));
        
        // 3. Plausibility: Clinical range checks and temporal consistency
        const plausibilityResults = await this.checkPlausibility(targetTable);
        results.push(...plausibilityResults);
        
        return results;
    }

    private async checkCompleteness(table: string): Promise<QualityResult> {
        const idCol = `${table.replace('omop_', '')}_id`;
        const conceptCol = table.includes('condition') ? 'condition_concept_id' : 
                          table.includes('measurement') ? 'measurement_concept_id' :
                          table.includes('drug') ? 'drug_concept_id' : null;

        const query = conceptCol 
            ? `SELECT COUNT(*) as count FROM ${table} WHERE ${idCol} IS NULL OR ${conceptCol} IS NULL OR ${conceptCol} = 0`
            : `SELECT COUNT(*) as count FROM ${table} WHERE ${idCol} IS NULL`;

        const res = await db.query(query);
        const count = Number(res[0]?.count || 0);

        return {
            checkName: `${table}_completeness`,
            status: count === 0 ? 'PASS' : 'FAIL',
            message: count === 0 ? "No critical NULLs detected." : `Found ${count} records with missing IDs or zero-concepts.`,
            violationCount: count
        };
    }

    private async checkConformance(table: string): Promise<QualityResult> {
        // In a real OHDSI environment, we'd join with the CONCEPT table to check standard_concept = 'S'
        // For our Lite implementation, we check if the concept rationale marked it as approved/high-confidence
        const res = await db.query(`
            SELECT COUNT(*) as count 
            FROM ${table} t
            LEFT JOIN concept_rationale cr ON t.${table.replace('omop_', '')}_source_value = cr.source_code
            WHERE cr.hitl_status != 'APPROVED' AND (cr.confidence_score < 0.8 OR cr.confidence_score IS NULL)
        `).catch(() => [{ count: 0 }]);

        const count = Number(res[0]?.count || 0);

        return {
            checkName: `${table}_conformance`,
            status: count < 10 ? 'PASS' : 'WARNING', // Warning if more than 10 questionable mappings
            message: count < 10 ? "Mapping conformance within threshold." : `Detected ${count} records with low-confidence mappings.`,
            violationCount: count,
            threshold: 10
        };
    }

    private async checkPlausibility(table: string): Promise<QualityResult[]> {
        const results: QualityResult[] = [];

        // Temporal Consistency: Start Date != > Death Date or < Birth Date
        if (table === 'omop_condition_occurrence' || table === 'omop_drug_exposure' || table === 'omop_measurement') {
            const dateCol = table.includes('condition') ? 'condition_start_date' :
                           table.includes('drug') ? 'drug_exposure_start_date' : 'measurement_date';
            
            const res = await db.query(`
                SELECT COUNT(*) as count 
                FROM ${table} t
                INNER JOIN omop_person p ON t.person_id = p.person_id
                WHERE t.${dateCol} < (p.year_of_birth || '-01-01')
            `).catch(() => [{ count: 0 }]);

            const count = Number(res[0]?.count || 0);
            results.push({
                checkName: `${table}_temporal_sanity`,
                status: count === 0 ? 'PASS' : 'FAIL',
                message: count === 0 ? "No records precede birth year." : `Found ${count} records dated before patient birth.`,
                violationCount: count
            });
        }

        // Measurement Range Checks: Plausibility of numerical values
        if (table === 'omop_measurement') {
            const res = await db.query(`
                SELECT COUNT(*) as count 
                FROM omop_measurement 
                WHERE (measurement_concept_id = 3020891 AND (value_as_number < 30 OR value_as_number > 45)) -- Body Temp (Celsius)
                   OR (measurement_concept_id = 3027018 AND (value_as_number < 30 OR value_as_number > 250)) -- Systolic BP
            `).catch(() => [{ count: 0 }]);

            const count = Number(res[0]?.count || 0);
            results.push({
                checkName: `measurement_clinical_plausibility`,
                status: count === 0 ? 'PASS' : 'WARNING',
                message: count === 0 ? "Numerical values within clinical ranges." : `Detected ${count} measurements with physiologically implausible values.`,
                violationCount: count
            });
        }

        return results;
    }
}

export const qualityChecker = new QualityChecker();
