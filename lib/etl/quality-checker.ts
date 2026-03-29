import { db } from "../db/index.js";
import { logger } from "../agents/voltagent-config.js";
import { SchemaVectorService } from "../vectors/schema-vector-service";

export type CheckStatus = "PASS" | "FAIL" | "WARN";

export interface CheckResult {
    table: string;
    column?: string;
    type: string;
    status: CheckStatus;
    violations: number;
    message: string;
}

/**
 * Interface for a Data Quality Rule
 */
export interface IDQDRule {
    name: string;
    type: string;
    apply(table: string): Promise<CheckResult[]>;
}

/**
 * Base Rule for Conformance (Mandatory columns)
 */
class MandatoryColumnRule implements IDQDRule {
    name = "Conformance: Mandatory Columns";
    type = "CONFORMANCE_MANDATORY";

    private rules: Record<string, string[]> = {
        'person': ['person_id', 'gender_concept_id', 'year_of_birth'],
        'condition': ['person_id', 'condition_concept_id', 'condition_start_date'],
        'measurement': ['person_id', 'measurement_concept_id', 'measurement_date'],
        'visit': ['person_id', 'visit_concept_id', 'visit_start_date']
    };

    async apply(table: string): Promise<CheckResult[]> {
        const base = table.replace('omop_', '').split('_')[0];
        const mandatory = this.rules[base] || [];
        const results: CheckResult[] = [];

        for (const col of mandatory) {
            const res = await db.query(`SELECT COUNT(*) as count FROM ${table} WHERE ${col} IS NULL OR ${col} = ''`);
            const count = (res as any)[0].count;
            results.push({
                table,
                column: col,
                type: this.type,
                status: count > 0 ? 'FAIL' : 'PASS',
                violations: count,
                message: count > 0 ? `${count} records missing mandatory column ${col}` : 'OK'
            });
        }
        return results;
    }
}

/**
 * Base Rule for Foreign Key Integrity
 */
class FKIntegrityRule implements IDQDRule {
    name = "Conformance: FK Integrity";
    type = "CONFORMANCE_FK_INTEGRITY";

    private fkRules: Record<string, { col: string, fkBase: string, fkCol: string }[]> = {
        'condition': [
            { col: 'person_id', fkBase: 'person', fkCol: 'person_id' },
            { col: 'visit_occurrence_id', fkBase: 'visit', fkCol: 'visit_occurrence_id' }
        ],
        'measurement': [
            { col: 'person_id', fkBase: 'person', fkCol: 'person_id' }
        ]
    };

    async apply(table: string): Promise<CheckResult[]> {
        const base = table.replace('omop_', '').split('_')[0];
        if (base === 'person') return [];

        const rules = this.fkRules[base] || [];
        const results: CheckResult[] = [];
        const suffix = table.replace('omop_' + base, '');

        for (const r of rules) {
            const fkTable = `omop_${r.fkBase}${suffix}`;
            const tableExists = await db.query(`SELECT name FROM sqlite_master WHERE type='table' AND name='${fkTable}'`);
            if ((tableExists as any[]).length === 0) continue;

            const res = await db.query(
                `SELECT COUNT(*) as count FROM ${table} T ` +
                `LEFT JOIN ${fkTable} F ON T.${r.col} = F.${r.fkCol} ` +
                `WHERE F.${r.fkCol} IS NULL AND T.${r.col} IS NOT NULL`
            );
            const count = (res as any)[0].count;
            results.push({
                table,
                column: r.col,
                type: this.type,
                status: count > 0 ? 'FAIL' : 'PASS',
                violations: count,
                message: count > 0 ? `${count} orphaned records referencing ${fkTable}` : 'OK'
            });
        }
        return results;
    }
}

/**
 * Base Rule for Temporal Integrity (Start Date <= End Date)
 */
class TemporalIntegrityRule implements IDQDRule {
    name = "Plausibility: Temporal Integrity";
    type = "PLAUSIBILITY_TEMPORAL";

    async apply(table: string): Promise<CheckResult[]> {
        const base = table.replace('omop_', '').split('_')[0];
        const datePairs: Record<string, [string, string]> = {
            'visit': ['visit_start_date', 'visit_end_date'],
            'condition': ['condition_start_date', 'condition_end_date'],
            'drug_exposure': ['drug_exposure_start_date', 'drug_exposure_end_date']
        };

        const pair = datePairs[base];
        if (!pair) return [];

        const [start, end] = pair;
        const res = await db.query(`SELECT COUNT(*) as count FROM ${table} WHERE ${end} < ${start} AND ${end} IS NOT NULL`);
        const count = (res as any)[0].count;

        return [{
            table,
            column: `${start}/${end}`,
            type: this.type,
            status: count > 0 ? 'FAIL' : 'PASS',
            violations: count,
            message: count > 0 ? `${count} records with illogical date sequence` : 'OK'
        }];
    }
}

/**
 * Rule for Schema Compliance (Standardized RAG Check)
 */
class SchemaComplianceRule implements IDQDRule {
    name = "Conformance: Schema Compliance";
    type = "CONFORMANCE_SCHEMA";

    async apply(table: string): Promise<CheckResult[]> {
        const base = table.replace('omop_', '').split('_')[0].toUpperCase();
        
        // Search for the table in the vectorized schema
        const results = await SchemaVectorService.search(`The ${base} table`, 1);
        const match = results.find(r => r.metadata.name === base);

        if (!match) {
            return [{
                table,
                type: this.type,
                status: 'WARN',
                violations: 1,
                message: `Table ${base} not found in standardized OMOP v5.4 schema.`
            }];
        }

        return [{
            table,
            type: this.type,
            status: 'PASS',
            violations: 0,
            message: `Table matches OMOP standard: ${match.metadata.description}`
        }];
    }
}

/**
 * Rule for Genomic Data Integrity (VAF Range)
 */
class GenomicDataRule implements IDQDRule {
  name = "Plausibility: Genomic Invariants";
  type = "PLAUSIBILITY_GENOMIC";

  async apply(table: string): Promise<CheckResult[]> {
    const base = table.toUpperCase();
    if (!base.includes('VARIANT') && !base.includes('GENOMIC')) return [];

    // Try finding VAF column (support standard name or short-form 'vaf')
    const colsRes = await db.query(`PRAGMA table_info(${table})`);
    const cols = (colsRes as any[]).map(c => c.name.toLowerCase());
    const vafCol = cols.find(c => c === 'vaf' || c === 'variant_allele_frequency');

    if (!vafCol) return [];

    const res = await db.query(`SELECT COUNT(*) as count FROM ${table} WHERE ${vafCol} < 0 OR ${vafCol} > 1`);
    const count = (res as any)[0].count;

    return [{
      table,
      column: vafCol,
      type: this.type,
      status: count > 0 ? 'FAIL' : 'PASS',
      violations: count,
      message: count > 0 ? `${count} records with invalid Variant Allele Frequency (>1.0 or <0.0)` : 'OK'
    }];
  }
}

/**
 * Data Quality Dashboard (DQD) Engine for Helix OS
 */
export class QualityChecker {
    private rules: IDQDRule[] = [
        new MandatoryColumnRule(),
        new FKIntegrityRule(),
        new TemporalIntegrityRule(),
        new SchemaComplianceRule(),
        new GenomicDataRule()
    ];

    /**
     * Executes the registered DQD rules against a set of tables.
     */
    async executeDQDRules(targetTables: string[]): Promise<any> {
        const results: CheckResult[] = [];
        logger.info(`[HTDE] Stage: Integrity Check (DQD) - Processing ${targetTables.length} tables`);

        for (const table of targetTables) {
            for (const rule of this.rules) {
                try {
                    const ruleResults = await rule.apply(table);
                    results.push(...ruleResults);
                } catch (err: any) {
                    logger.error(`Rule ${rule.name} failed on table ${table}: ${err.message}`);
                }
            }
        }

        return {
            total_checks: results.length,
            failures: results.filter(r => r.status === 'FAIL').length,
            warnings: results.filter(r => r.status === 'WARN').length,
            details: results
        };
    }

    /**
     * Static helper for quick checks
     */
    static async check(table: string, columns: string[] = []): Promise<CheckResult[]> {
        const checker = new QualityChecker();
        const results = await checker.executeDQDRules([table]);
        return results.details;
    }

    /**
     * Allows dynamic expansion of rules (e.g., from the UI/Agent)
     */
    registerRule(rule: IDQDRule) {
        this.rules.push(rule);
    }
}

export const qualityChecker = new QualityChecker();
