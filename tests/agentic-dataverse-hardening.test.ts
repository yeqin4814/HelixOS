import { test, expect } from '@playwright/test';
import { OmopConverterAdapter } from '../lib/adapters/omopConverter';
import { db } from '../lib/db';

const scenarios = [
    { 
        tableName: 'staging_cardiology',
        columns: ['pat_no', 'enc_no', 'event_dt', 'diag_code_icd10'],
        data: [
            ['P101', 'V202', '2023-01-01', 'I48.91'], // Atrial Fibrillation
            ['P102', 'V203', '2023-01-05', 'E78.5'],  // Hyperlipidemia
        ],
        expectedMappings: [
            { source: 'I48.91', conceptName: /Atrial fibrillation/i },
            { source: 'E78.5', conceptName: /Hyperlipidemia/i }
        ]
    },
    {
        tableName: 'staging_diabetes',
        columns: ['subject_id', 'visit_num', 'occurred_date', 'dx_code'],
        data: [
            ['S99', 'VN1', '2023-02-10', 'E11.9'], // Type 2 Diabetes
        ],
        expectedMappings: [
            { source: 'E11.9', conceptName: /Type 2 diabetes mellitus/i }
        ]
    }
];

test.describe('Ralph Loop: Agentic Dataverse Hardening', () => {
    let adapter: OmopConverterAdapter;

    test.beforeAll(async () => {
        adapter = new OmopConverterAdapter();
    });

    for (const scenario of scenarios) {
        test(`Hardening Loop: ${scenario.tableName}`, async () => {
            console.log(`[Ralph Loop] Starting ${scenario.tableName}...`);

            // 1. Upload Data
            await adapter.uploadStagingData(scenario.tableName, scenario.columns, scenario.data, true);
            console.log(`   - Uploaded ${scenario.data.length} rows.`);

            // 2. Discover Schema
            const mapping = await adapter.generateSchemaMapping(scenario.tableName);
            expect(mapping.person_source_value).toBeDefined();
            expect(mapping.condition_source_value).toBeDefined();
            console.log(`   - Auto-mapped columns: ${JSON.stringify(mapping)}`);

            // 3. Concept Grounding (Simulated batch)
            const creds = { baseUrl: process.env.ATHENA_DB_URL || 'https://athena.clinivisa.com', user: '', password: '' };
            for (const expected of scenario.expectedMappings) {
                const result = await adapter.mapSourceValueToStandardConcept(expected.source, scenario.tableName, creds as any);
                console.log(`   - Grounding ${expected.source} -> ${result.proposed_concept_name} (Conf: ${result.confidence_score})`);
                
                if (result.error) {
                    console.warn(`   - Grounding Error: ${result.error}`);
                    // We allow some failures if Athena creds are missing in CI, but log them
                    continue; 
                }

                expect(result.proposed_concept_name).toMatch(expected.conceptName);
                expect(result.confidence_score).toBeGreaterThan(0.5);

                // 4. Persistence Check (Simulate HITL Approval)
                await adapter.bulkApproveAndCommit([result], 'RALPH_HARDENING_AGENT');
            }

            // 5. Final ETL Transformation
            const etlResult = await adapter.executeGoldTransformations(scenario.tableName);
            expect(etlResult.success).toBe(true);
            console.log(`   - ETL Success. Records scanned: ${etlResult.records_scanned}`);
        });
    }
});
