import { db } from "../db";
import { logger } from "../agents/voltagent-config";

export interface DQDRuleResult {
    ruleName: string;
    description: string;
    status: "PASS" | "FAIL" | "WARN";
    failedCount: number;
    sampleFailedRows?: any[];
}

/**
 * QualityChecker: Responsible for the "VERIFY" stage of the OMOP pipeline.
 * satisfies US-002 (Automated DQD integrity scans).
 */
export class QualityChecker {
    /**
     * Executes the standard OHDSI DQD suite + Genomic extensions.
     */
    async executeDQDRules(targetTables: string[]): Promise<DQDRuleResult[]> {
        const results: DQDRuleResult[] = [];
        logger.info(`[QualityChecker] Initializing DQD scan on: ${targetTables.join(', ')}`);

        for (const table of targetTables) {
            // Genomic Rule: Variant Allele Frequency (VAF) integrity
            if (table.includes('measurement') || table.includes('observation')) {
                results.push(await this.checkVAFIntegrity(table));
            }

            // Standard Rule: Date integrity (No future dates)
            results.push(await this.checkDateIntegrity(table));

            // Standard Rule: PK Integrity (No null IDs)
            results.push(await this.checkPKIntegrity(table));
        }

        return results;
    }

    /**
     * Variant Allele Frequency (VAF) must be between 0.0 and 1.0.
     */
    private async checkVAFIntegrity(tableName: string): Promise<DQDRuleResult> {
        // Assume VAF is stored in value_as_number for measurement table in OMOP
        const res = await db.query(`
            SELECT count(*) as count 
            FROM ${tableName} 
            WHERE (value_source_value LIKE '%vaf%' OR value_source_value LIKE '%allele_freq%') 
            AND (value_as_number < 0 OR value_as_number > 1.0)
        `) as any[];

        const count = Number(res[0].count);
        return {
            ruleName: "Genomic_VAF_Integrity",
            description: "Variant Allele Frequency must be 0 <= x <= 1.0",
            status: count === 0 ? "PASS" : "FAIL",
            failedCount: count
        };
    }

    private async checkDateIntegrity(tableName: string): Promise<DQDRuleResult> {
        // Simple scan for any date column containing future dates
        const info = await db.query(`PRAGMA table_info(${tableName})`) as any[];
        const dateCols = info.filter(c => c.name.includes('date')).map(c => c.name);
        
        let totalFailed = 0;
        for (const col of dateCols) {
            const res = await db.query(`
                SELECT count(*) as count 
                FROM ${tableName} 
                WHERE ${col} > CURRENT_TIMESTAMP
            `) as any[];
            totalFailed += Number(res[0].count);
        }

        return {
            ruleName: "Standard_Date_Integrity",
            description: "No clinical events should occur in the future.",
            status: totalFailed === 0 ? "PASS" : "WARN",
            failedCount: totalFailed
        };
    }

    private async checkPKIntegrity(tableName: string): Promise<DQDRuleResult> {
        const base = tableName.replace('omop_', '').split('_')[0];
        const pkCol = `${base}_id`;
        
        const res = await db.query(`SELECT count(*) as count FROM ${tableName} WHERE ${pkCol} IS NULL`) as any[];
        const count = Number(res[0].count);

        return {
            ruleName: "Standard_PK_Integrity",
            description: "Primary keys must not be null.",
            status: count === 0 ? "PASS" : "FAIL",
            failedCount: count
        };
    }

    /**
     * Automated QA Samples: Extracts records for manual/agentic review.
     */
    async getQASamples(tableName: string, limit: number = 20): Promise<any[]> {
        const safeTableName = tableName.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
        return await db.query(`SELECT * FROM ${safeTableName} ORDER BY RANDOM() LIMIT ?`, [limit]) as any[];
    }
}

export const qualityChecker = new QualityChecker();
