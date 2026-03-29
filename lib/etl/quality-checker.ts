import { db } from "../db/index.js";
import { logger } from "../agents/voltagent-config.js";

/**
 * Data Quality Dashboard (DQD) Implementation for Helix OS
 * Provides automated integrity checks for OMOP-standardized datasets.
 */
export class QualityChecker {
    /**
     * Executes a set of plausibility and conformance checks.
     */
    async executeDQDRules(targetTables: string[]): Promise<any> {
        const results: any[] = [];
        logger.info(`[HTDE] Stage: Integrity Check (DQD)`);

        for (const table of targetTables) {
            // 1. Conformance: Check for mandatory columns that are NULL
            const mandatoryRes = await this.checkMandatoryColumns(table);
            results.push(...mandatoryRes);

            // 2. Conformance: Check for FK integrity (e.g., person_id must exist in person table)
            const fkIntegrity = await this.checkFKIntegrity(table);
            results.push(...fkIntegrity);

            // 3. Plausibility: Check for temporal integrity (e.g., start_date <= end_date)
            const temporalIntegrity = await this.checkTemporalIntegrity(table);
            results.push(...temporalIntegrity);
        }

        const summary = {
            total_checks: results.length,
            failures: results.filter(r => r.status === 'FAIL').length,
            warnings: results.filter(r => r.status === 'WARN').length,
            details: results
        };

        return summary;
    }

    private getBaseName(table: string): string {
        return table.replace('omop_', '').split('_')[0];
    }

    private async checkMandatoryColumns(table: string): Promise<any[]> {
        const base = this.getBaseName(table);
        const rules: Record<string, string[]> = {
            'person': ['person_id', 'gender_concept_id', 'year_of_birth'],
            'condition': ['person_id', 'condition_concept_id', 'condition_start_date'],
            'measurement': ['person_id', 'measurement_concept_id', 'measurement_date'],
            'visit': ['person_id', 'visit_concept_id', 'visit_start_date']
        };

        const mandatory = rules[base] || [];
        const results = [];

        for (const col of mandatory) {
            const res = await db.query(`SELECT COUNT(*) as count FROM ${table} WHERE ${col} IS NULL OR ${col} = ''`);
            const count = (res as any)[0].count;
            results.push({
                table,
                column: col,
                type: 'CONFORMANCE_MANDATORY',
                status: count > 0 ? 'FAIL' : 'PASS',
                violations: count,
                message: count > 0 ? `${count} records missing mandatory column ${col}` : 'OK'
            });
        }
        return results;
    }

    private async checkFKIntegrity(table: string): Promise<any[]> {
        const base = this.getBaseName(table);
        if (base === 'person') return []; // Root table

        const fkRules: Record<string, { col: string, fkBase: string, fkCol: string }[]> = {
            'condition': [
                { col: 'person_id', fkBase: 'person', fkCol: 'person_id' },
                { col: 'visit_occurrence_id', fkBase: 'visit', fkCol: 'visit_occurrence_id' }
            ],
            'measurement': [
                { col: 'person_id', fkBase: 'person', fkCol: 'person_id' }
            ]
        };

        const rules = fkRules[base] || [];
        const results = [];

        // Match table names with same suffix if possible
        const suffix = table.replace('omop_' + base, '');

        for (const r of rules) {
            const fkTable = `omop_${r.fkBase}${suffix}`;
            
            // Check if fkTable actually exists before running
            const tableExists = await db.query(`SELECT name FROM sqlite_master WHERE type='table' AND name='${fkTable}'`);
            if ((tableExists as any[]).length === 0) continue;

            // Check for orphaned records
            const res = await db.query(
                `SELECT COUNT(*) as count FROM ${table} T ` +
                `LEFT JOIN ${fkTable} F ON T.${r.col} = F.${r.fkCol} ` +
                `WHERE F.${r.fkCol} IS NULL AND T.${r.col} IS NOT NULL`
            );
            const count = (res as any)[0].count;
            results.push({
                table: table,
                column: r.col,
                type: 'CONFORMANCE_FK_INTEGRITY',
                status: count > 0 ? 'FAIL' : 'PASS',
                violations: count,
                message: count > 0 ? `${count} orphaned records (referencing non-existent ${fkTable})` : 'OK'
            });
        }
        return results;
    }

    private async checkTemporalIntegrity(table: string): Promise<any[]> {
        const base = this.getBaseName(table);
        const results = [];
        if (base === 'visit') {
            const res = await db.query(`SELECT COUNT(*) as count FROM ${table} WHERE visit_end_date < visit_start_date AND visit_end_date IS NOT NULL`);
            const count = (res as any)[0].count;
            results.push({
                table,
                column: 'visit_dates',
                type: 'PLAUSIBILITY_TEMPORAL',
                status: count > 0 ? 'FAIL' : 'PASS',
                violations: count,
                message: count > 0 ? `${count} records with visit_end_date before visit_start_date` : 'OK'
            });
        } else if (base === 'condition') {
            const res = await db.query(`SELECT COUNT(*) as count FROM ${table} WHERE condition_end_date < condition_start_date AND condition_end_date IS NOT NULL`);
            const count = (res as any)[0].count;
            results.push({
                table,
                column: 'condition_dates',
                type: 'PLAUSIBILITY_TEMPORAL',
                status: count > 0 ? 'FAIL' : 'PASS',
                violations: count,
                message: count > 0 ? `${count} records with condition_end_date before condition_start_date` : 'OK'
            });
            // Also plausibility: condition cannot start in the future relative to some bounds, but for now we stick to start <= end
        } else if (base === 'drug_exposure') {
            const res = await db.query(`SELECT COUNT(*) as count FROM ${table} WHERE drug_exposure_end_date < drug_exposure_start_date AND drug_exposure_end_date IS NOT NULL`);
            const count = (res as any)[0].count;
            results.push({
                table,
                column: 'drug_exposure_dates',
                type: 'PLAUSIBILITY_TEMPORAL',
                status: count > 0 ? 'FAIL' : 'PASS',
                violations: count,
                message: count > 0 ? `${count} records with drug_exposure_end_date before drug_exposure_start_date` : 'OK'
            });
        }
        return results;
    }
}

export const qualityChecker = new QualityChecker();
