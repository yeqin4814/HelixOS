import { db } from '../../db';

export interface StagingStats {
    tableName: string;
    rowCount: number;
    columns: string[];
    sampleData: any[];
}

export class SchemaBroker {
    async getStagingSchemaDetails(tableName: string): Promise<StagingStats> {
        const safeTableName = tableName.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
        const existsRes = await db.query(`SELECT name FROM sqlite_master WHERE type='table' AND name=?`, [safeTableName]);

        if (existsRes.length === 0) throw new Error(`Staging table ${safeTableName} does not exist`);

        const colsRes = await db.query(`PRAGMA table_info(${safeTableName})`);
        const columns = colsRes.map((r: any) => r.name);

        const countRes = await db.query(`SELECT COUNT(*) as count FROM ${safeTableName}`);
        const rowCount = countRes.length > 0 ? Number(countRes[0].count) : 0;

        const sampleRes = await db.query(`SELECT * FROM ${safeTableName} LIMIT 5`);

        return { tableName: safeTableName, rowCount, columns, sampleData: sampleRes };
    }

    async generateSchemaMapping(tableName: string): Promise<Record<string, string>> {
        const colQuery = `PRAGMA table_info(${tableName})`;
        const colsRes = await db.query(colQuery);
        const columns = colsRes.map((r: any) => r.name.toLowerCase());

        const mapping: Record<string, string> = {};

        const findBest = (patterns: { score: number, regex: RegExp }[], exclude: string[] = []): string | null => {
            let bestCol: string | null = null;
            let maxScore = -1;
            for (const col of columns) {
                if (exclude.includes(col)) continue;
                let currentMax = 0;
                for (const p of patterns) if (p.regex.test(col)) currentMax = Math.max(currentMax, p.score);
                if (currentMax > maxScore) { maxScore = currentMax; bestCol = col; }
            }
            return maxScore > 0 ? bestCol : null;
        };

        const personCol = findBest([
            { score: 100, regex: /^person_id$|^patient_id$|^subject_id$/ },
            { score: 95, regex: /^pat_no$|^patient_num$|^subject_num$/ },
            { score: 90, regex: /^pat_id$|^mrn$|^member_id$/ }
        ]);
        mapping.person_source_value = personCol || 'patient_id';

        const visitCol = findBest([
            { score: 100, regex: /^visit_id$|^encounter_id$|^visit_occurrence_id$/ },
            { score: 95, regex: /^visit_no$|^enc_no$|^stay_id$/ }
        ], [personCol || '']);
        mapping.visit_source_value = visitCol || 'visit_id';

        mapping.date_column = findBest([
            { score: 100, regex: /^start_date$|^event_date$/ },
            { score: 90, regex: /date|time|timestamp|dt$/ }
        ]) || 'date';

        mapping.condition_source_value = findBest([
            { score: 100, regex: /^diagnosis_code$|^condition_code$|^icd_code$/ },
            { score: 80, regex: /code/ },
            { score: 60, regex: /diag|cond|dx/ }
        ], [mapping.person_source_value, mapping.visit_source_value]) || 'diagnosis_code';

        return mapping;
    }
}
