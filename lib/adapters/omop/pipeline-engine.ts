import { db } from '../../db';

export class PipelineEngine {
    async executeGoldTransformations(
        tableName: string, 
        mappingJson: Record<string, string>,
        conceptMap: Map<string, any>,
        personMap: Record<string, number>
    ): Promise<any> {
        const safeTableName = tableName.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
        const sourceRows = await db.query(`SELECT * FROM ${safeTableName}`);
        
        let conditionCount = 0;
        let measurementCount = 0;

        const conditionBatch = [];
        const measurementBatch = [];

        for (const row of sourceRows as Record<string, any>[]) {
            const pValue = row[mappingJson.person_source_value];
            const personId = personMap[pValue];
            if (!personId) continue;

            const sourceCode = row[mappingJson.condition_source_value] as string;
            const mapping = conceptMap.get(sourceCode);

            if (mapping && mapping.domain === 'Condition') {
                conditionBatch.push({
                    sql: `INSERT INTO omop_condition_occurrence (person_id, condition_concept_id, condition_start_date, condition_source_value, condition_type_concept_id) VALUES (?, ?, ?, ?, ?)`,
                    args: [personId, mapping.id, row[mappingJson.date_column], sourceCode, 32020]
                });
                conditionCount++;
            } else if (mapping && mapping.domain === 'Measurement') {
                measurementBatch.push({
                    sql: `INSERT INTO omop_measurement (person_id, measurement_concept_id, measurement_date, measurement_source_value, measurement_type_concept_id) VALUES (?, ?, ?, ?, ?)`,
                    args: [personId, mapping.id, row[mappingJson.date_column], sourceCode, 32020]
                });
                measurementCount++;
            }
        }

        if (conditionBatch.length > 0) await db.batch(conditionBatch);
        if (measurementBatch.length > 0) await db.batch(measurementBatch);

        return {
            success: true,
            records_scanned: sourceRows.length,
            tasks: [
                { table: 'condition_occurrence', count: conditionCount },
                { table: 'measurement', count: measurementCount }
            ]
        };
    }
}
