import { describe, it, expect, beforeEach, vi } from 'vitest';
import { declarativeEngine } from './declarative-engine';

// Mock DB
const mockBatch = vi.fn();
const mockQuery = vi.fn();

vi.mock('../db', () => ({
    db: {
        batch: (args: any) => mockBatch(args),
        query: (sql: string, args?: any) => mockQuery(sql, args),
        execute: vi.fn(),
    }
}));

describe('Declarative ETL Engine', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should transform staging data to multiple OMOP tables via manifest', async () => {
        const manifest = {
            manifest_id: 'test_manifest',
            source_table: 'staging_data',
            steps: [
                {
                    target_table: 'omop_condition_occurrence',
                    domain_id: 'Condition',
                    mappings: {
                        condition_concept_id: '$TARGET_CONCEPT_ID',
                        condition_source_value: '$SOURCE_VALUE',
                        condition_start_date: 'date_col'
                    }
                },
                {
                    target_table: 'omop_measurement',
                    domain_id: 'Measurement',
                    mappings: {
                        measurement_concept_id: '$TARGET_CONCEPT_ID',
                        measurement_source_value: '$SOURCE_VALUE',
                        value_as_number: '$SOURCE_COL:val'
                    }
                }
            ]
        };

        const sourceRows = [
            { internal_id: 1, person_id: 'P1', source_value: 'C10', date_col: '2023-01-01', val: 0 },
            { internal_id: 2, person_id: 'P1', source_value: 'M20', date_col: '2023-01-02', val: 98.6 }
        ];

        mockQuery.mockResolvedValueOnce(sourceRows);

        const conceptMap = new Map([
            ['C10', { id: 1001, domain: 'Condition' }],
            ['M20', { id: 2001, domain: 'Measurement' }]
        ]);

        const personMap = { 'P1': 1 };

        const result = await declarativeEngine.executeManifest(manifest as any, conceptMap, personMap);

        expect(result.status).toBe('Success');
        expect(result.records_generated).toBe(2);
        expect(result.table_metrics['omop_condition_occurrence']).toBe(1);
        expect(result.table_metrics['omop_measurement']).toBe(1);

        // Verify Batch Content
        expect(mockBatch).toHaveBeenCalled();
        const batch = mockBatch.mock.calls[0][0];
        
        // Find Condition Insert
        const condInsert = batch.find((b: any) => b.sql.includes('omop_condition_occurrence'));
        expect(condInsert.args).toContain(1001); // Target Concept
        expect(condInsert.args).toContain('C10'); // Source Value
        expect(condInsert.args).toContain('2023-01-01'); // Date

        // Find Measurement Insert
        const measInsert = batch.find((b: any) => b.sql.includes('omop_measurement'));
        expect(measInsert.args).toContain(2001);
        expect(measInsert.args).toContain(98.6); // Value as number
    });

    it('should handle large batches correctly', async () => {
        const manifest = {
            manifest_id: 'batch_test',
            source_table: 'staging_data',
            steps: [{
                target_table: 'omop_condition_occurrence',
                domain_id: 'Condition',
                mappings: { condition_concept_id: '$TARGET_CONCEPT_ID' }
            }],
            options: { batch_size: 2 }
        };

        const sourceRows = [
            { internal_id: 1, person_id: 'P1', source_value: 'C1' },
            { internal_id: 2, person_id: 'P2', source_value: 'C1' },
            { internal_id: 3, person_id: 'P3', source_value: 'C1' }
        ];

        mockQuery.mockResolvedValueOnce(sourceRows);
        const conceptMap = new Map([['C1', { id: 1001, domain: 'Condition' }]]);
        const personMap = { 'P1': 1, 'P2': 2, 'P3': 3 };

        await declarativeEngine.executeManifest(manifest as any, conceptMap, personMap);

        // Should call batch twice (3 records / batch_size 2 = 2 batches)
        expect(mockBatch).toHaveBeenCalledTimes(2);
    });
});
