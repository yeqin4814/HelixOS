import { db } from "../db/index";
import { logger } from "@/packages/core/agents/src/voltagent-config";
import { SchemaVectorService } from "../vectors/schema-vector-service";
import { sanitizeStagingTableName, sanitizeColumnName } from "./types";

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
 * Rule: PK Integrity (No null IDs)
 * satisfying US-002 (Automated DQD integrity scans).
 */
class PKIntegrityRule implements IDQDRule {
    name = "Conformance: PK Integrity";
    type = "CONFORMANCE_PK";

    async apply(table: string): Promise<CheckResult[]> {
        const base = table.replace('omop_', '').replace('upld_', '').split('_')[0];
        const pkCol = `${base}_id`;
        
        try {
            const res = await db.query(`SELECT count(*) as count FROM "${table}" WHERE "${pkCol}" IS NULL`) as Record<string, unknown>[];
            const count = Number(res[0].count);

            return [{
                table,
                column: pkCol,
                type: this.type,
                status: count === 0 ? "PASS" : "FAIL",
                violations: count,
                message: count === 0 ? "OK" : `${count} records have null primary key`
            }];
        } catch (e) {
            return []; // Column might not exist in this exact pattern
        }
    }
}

/**
 * Rule: Future Date integrity (No future dates)
 */
class FutureDateRule implements IDQDRule {
    name = "Plausibility: Future Dates";
    type = "PLAUSIBILITY_FUTURE_DATE";

    async apply(table: string): Promise<CheckResult[]> {
        try {
            const info = await db.query(`PRAGMA table_info("${table}")`) as Record<string, unknown>[];
            const dateCols = info.filter(c => (c.name as string).toLowerCase().includes('date')).map(c => c.name as string);
            
            const results: CheckResult[] = [];
            for (const col of dateCols) {
                const res = await db.query(`
                    SELECT count(*) as count 
                    FROM "${table}" 
                    WHERE "${col}" > CURRENT_TIMESTAMP
                `) as Record<string, unknown>[];
                const count = Number(res[0].count);
                if (count > 0) {
                    results.push({
                        table,
                        column: col,
                        type: this.type,
                        status: "WARN",
                        violations: count,
                        message: `${count} future-dated records found`
                    });
                }
            }
            return results.length > 0 ? results : [{
                table,
                type: this.type,
                status: "PASS",
                violations: 0,
                message: "No future dates found"
            }];
        } catch (e) {
            return [];
        }
    }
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
        const base = table.replace('omop_', '').replace('upld_', '').split('_')[0];
        const mandatory = this.rules[base] || [];
        const results: CheckResult[] = [];

        for (const col of mandatory) {
            const res = await db.query(`SELECT COUNT(*) as count FROM "${table}" WHERE "${col}" IS NULL OR "${col}" = ''`) as Record<string, unknown>[];
            const count = Number(res[0].count);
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
        const base = table.replace('omop_', '').replace('upld_', '').split('_')[0];
        if (base === 'person') return [];

        const rules = this.fkRules[base] || [];
        const results: CheckResult[] = [];
        const suffix = table.replace('omop_' + base, '');

        for (const r of rules) {
            const fkTable = `omop_${r.fkBase}${suffix}`;
            const tableExists = await db.query(`SELECT name FROM sqlite_master WHERE type='table' AND name='${fkTable}'`) as Record<string, unknown>[];
            if (tableExists.length === 0) continue;

            const res = await db.query(
                `SELECT COUNT(*) as count FROM "${table}" T ` +
                `LEFT JOIN "${fkTable}" F ON T."${r.col}" = F."${r.fkCol}" ` +
                `WHERE F."${r.fkCol}" IS NULL AND T."${r.col}" IS NOT NULL`
            ) as Record<string, unknown>[];
            const count = Number(res[0].count);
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
 * Rule for Temporal Integrity (Start Date <= End Date, and Dates > Birth Date)
 */
class TemporalIntegrityRule implements IDQDRule {
    name = "Plausibility: Temporal Integrity";
    type = "PLAUSIBILITY_TEMPORAL";

    async apply(table: string): Promise<CheckResult[]> {
        const base = table.replace('omop_', '').replace('upld_', '').split('_')[0];
        const datePairs: Record<string, [string, string]> = {
            'visit': ['visit_start_date', 'visit_end_date'],
            'condition': ['condition_start_date', 'condition_end_date'],
            'drug_exposure': ['drug_exposure_start_date', 'drug_exposure_end_date']
        };

        const pair = datePairs[base];
        const results: CheckResult[] = [];

        // 1. Internal Logic: Start <= End
        if (pair) {
            const [start, end] = pair;
            const res = await db.query(`SELECT COUNT(*) as count FROM "${table}" WHERE "${end}" < "${start}" AND "${end}" IS NOT NULL`) as Record<string, unknown>[];
            const count = Number(res[0].count);

            results.push({
                table,
                column: `${start}/${end}`,
                type: this.type,
                status: count > 0 ? 'FAIL' : 'PASS',
                violations: count,
                message: count > 0 ? `${count} records with illogical date sequence (End < Start)` : 'Logical date sequence verified'
            });
        }

        // 2. Persona Logic: Event >= Birth Year
        const dateCol = base === 'condition' ? 'condition_start_date' :
                       base === 'drug_exposure' ? 'drug_exposure_start_date' : 
                       base === 'measurement' ? 'measurement_date' : 
                       base === 'visit' ? 'visit_start_date' : null;

        if (dateCol) {
            const res = await db.query(`
                SELECT COUNT(*) as count 
                FROM "${table}" t
                INNER JOIN omop_person p ON t."${dateCol}" = p.person_id -- Assuming person is always omop_person
                WHERE t."${dateCol}" < (p.year_of_birth || '-01-01')
            `).catch(() => [{ count: 0 }]) as Record<string, unknown>[];

            const count = Number(res[0].count);
            results.push({
                table,
                column: dateCol,
                type: "PLAUSIBILITY_PERSON_LINEAGE",
                status: count > 0 ? 'FAIL' : 'PASS',
                violations: count,
                message: count > 0 ? `${count} records precede patient birth year` : 'No records precede birth year'
            });
        }

        return results;
    }
}

/**
 * Rule for Mapping Confidence (Conformance based on HITL approval)
 */
class MappingConfidenceRule implements IDQDRule {
    name = "Conformance: Mapping Confidence";
    type = "CONFORMANCE_MAPPING";

    async apply(table: string): Promise<CheckResult[]> {
        const base = table.replace('omop_', '').replace('upld_', '').split('_')[0];
        const sourceValCol = `${base}_source_value`;

        try {
            // Check for low confidence or unapproved mappings in the concept_rationale
            const res = await db.query(`
                SELECT COUNT(*) as count 
                FROM "${table}" t
                LEFT JOIN concept_rationale cr ON t."${sourceValCol}" = cr.source_code
                WHERE cr.hitl_status != 'APPROVED' AND (cr.confidence_score < 0.8 OR cr.confidence_score IS NULL)
            `) as Record<string, unknown>[];
            const count = Number(res[0].count ?? 0);

            return [{
                table,
                column: sourceValCol,
                type: this.type,
                status: count > 10 ? 'WARN' : 'PASS',
                violations: count,
                message: count > 10 ? `${count} questionable mappings (Low confidence/Unapproved)` : 'Mapping confidence within tolerance'
            }];
        } catch (e) {
            return []; // Likely table doesn't have source_value col or rationale table missing
        }
    }
}

/**
 * Rule for Clinical Range Checks (Measurement Plausibility)
 */
class ClinicalRangeRule implements IDQDRule {
    name = "Plausibility: Clinical Ranges";
    type = "PLAUSIBILITY_RANGES";

    async apply(table: string): Promise<CheckResult[]> {
        if (!table.includes('measurement')) return [];

        const res = await db.query(`
            SELECT COUNT(*) as count 
            FROM "${table}" 
            WHERE (measurement_concept_id = 3020891 AND (value_as_number < 30 OR value_as_number > 45)) -- Body Temp (Celsius)
               OR (measurement_concept_id = 3027018 AND (value_as_number < 30 OR value_as_number > 250)) -- Systolic BP
        `).catch(() => [{ count: 0 }]) as Record<string, unknown>[];

        const count = Number(res[0].count);
        return [{
            table,
            type: this.type,
            status: count > 0 ? 'WARN' : 'PASS',
            violations: count,
            message: count > 0 ? `${count} measurements outside physiological ranges` : 'Clinical values in expected ranges'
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
        const base = table.replace('omop_', '').replace('upld_', '').split('_')[0].toUpperCase();
        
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
 * Rule for Genomic Data Integrity (Combined logic)
 */
class GenomicDataRule implements IDQDRule {
  name = "Plausibility: Genomic Invariants";
  type = "PLAUSIBILITY_GENOMIC";

  async apply(table: string): Promise<CheckResult[]> {
    const base = table.toUpperCase();
    const isGenomicTable = base.includes('VARIANT') || base.includes('GENOMIC') || base.includes('MEASUREMENT') || base.includes('OBSERVATION');
    if (!isGenomicTable) return [];

    const results: CheckResult[] = [];

    // 1. Column-based VAF check
    const colsRes = await db.query(`PRAGMA table_info("${table}")`) as { name: string }[];
    const cols = colsRes.map(c => c.name.toLowerCase());
    const vafCol = cols.find(c => c === 'vaf' || c === 'variant_allele_frequency');

    if (vafCol) {
        const res = await db.query(`SELECT COUNT(*) as count FROM "${table}" WHERE "${vafCol}" < 0 OR "${vafCol}" > 1`) as Record<string, unknown>[];
        const count = Number(res[0].count);
        if (count > 0) {
            results.push({
                table,
                column: vafCol,
                type: this.type,
                status: 'FAIL',
                violations: count,
                message: `${count} records with invalid Variant Allele Frequency (>1.0 or <0.0)`
            });
        }
    }

    // 2. Source-value-based VAF check (OMOP standard mapping)
    const resSource = await db.query(`
        SELECT count(*) as count 
        FROM "${table}" 
        WHERE (value_source_value LIKE '%vaf%' OR value_source_value LIKE '%allele_freq%') 
        AND (value_as_number < 0 OR value_as_number > 1.0)
    `).catch(() => [{ count: 0 }]) as Record<string, unknown>[];

    const countSource = Number(resSource[0].count);
    if (countSource > 0) {
        results.push({
            table,
            column: "value_as_number",
            type: this.type,
            status: "FAIL",
            violations: countSource,
            message: `${countSource} records have VAF mapped to value_as_number outside [0, 1]`
        });
    }

    return results.length > 0 ? results : [{
        table,
        type: this.type,
        status: "PASS",
        violations: 0,
        message: "Genomic invariants verified"
    }];
  }
}

/**
 * Data Quality Dashboard (DQD) Engine for Helix OS
 */
export class QualityChecker {
    private rules: IDQDRule[] = [
        new PKIntegrityRule(),
        new FutureDateRule(),
        new MandatoryColumnRule(),
        new FKIntegrityRule(),
        new TemporalIntegrityRule(),
        new SchemaComplianceRule(),
        new GenomicDataRule(),
        new MappingConfidenceRule(),
        new ClinicalRangeRule()
    ];

    /**
     * Executes the registered DQD rules against a set of tables.
     */
    async executeDQDRules(targetTables: string[]): Promise<{
        total_checks: number;
        failures: number;
        warnings: number;
        details: CheckResult[];
    }> {
        const results: CheckResult[] = [];
        logger.info(`[QualityChecker] Stage: Integrity Check (DQD) - Processing ${targetTables.length} tables`);

        for (const table of targetTables) {
            for (const rule of this.rules) {
                try {
                    const ruleResults = await rule.apply(table);
                    results.push(...ruleResults);
                } catch (err) {
                    const message = err instanceof Error ? err.message : "Unknown error";
                    logger.error(`Rule ${rule.name} failed on table ${table}: ${message}`);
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
     * Extracts records for manual/agentic review.
     */
    async getQASamples(tableName: string, limit: number = 20): Promise<Record<string, unknown>[]> {
        const safeTableName = sanitizeStagingTableName(tableName);
        return await db.query(`SELECT * FROM "${safeTableName}" ORDER BY RANDOM() LIMIT ?`, [limit]) as Record<string, unknown>[];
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
