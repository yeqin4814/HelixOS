/**
 * OMOP Pipeline ETL Test
 * Verifies that the declarative YAML ETL broker works correctly with parallel batching.
 */

import { omopAdapter } from "@/lib/adapters/omopConverter";
import { db } from "@/lib/db";
import { logger } from "@/packages/core/agents/src/voltagent-config";

async function testPipeline() {
    console.log("--- Starting OMOP Pipeline ETL Test ---");

    try {
        // 1. Setup Staging Table with 100 rows for batching test
        const tableName = "staging_clinical_rows";
        await db.execute(`DROP TABLE IF EXISTS ${tableName}`);
        await db.execute(`CREATE TABLE ${tableName} (internal_id INTEGER PRIMARY KEY AUTOINCREMENT, patient_id TEXT, clinical_date TEXT, lab_test TEXT, lab_value TEXT, lab_unit TEXT)`);
        
        console.log("Generating 100 synthetic staging rows...");
        for (let i = 0; i < 100; i++) {
            const domain = i % 2 === 0 ? "Condition" : "Measurement";
            const code = domain === "Condition" ? "Diabetes" : "HbA1c";
            await db.execute(`INSERT INTO ${tableName} (patient_id, clinical_date, lab_test, lab_value, lab_unit) VALUES (?, ?, ?, ?, ?)`, 
                [`P${i}`, "2024-03-14", code, "7.0", "percent"]);
        }

        // 2. Mock Rationale for these codes
        await db.execute(`DELETE FROM concept_rationale`);
        await db.execute(`INSERT INTO concept_rationale (source_code, target_concept_id, themis_domain_routing, hitl_status) VALUES (?, ?, ?, ?)`, ["Diabetes", 201820, "Condition", "APPROVED"]);
        await db.execute(`INSERT INTO concept_rationale (source_code, target_concept_id, themis_domain_routing, hitl_status) VALUES (?, ?, ?, ?)`, ["HbA1c", 3004410, "Measurement", "APPROVED"]);

        // 3. Execute Transformation
        console.log("Executing Gold Transformations via PipelineBroker...");
        const result = await omopAdapter.executeGoldTransformations(tableName);

        console.log("ETL Result Summary:");
        console.log("- Success:", result.success ?? (result.status === 'Success'));
        console.log("- Records Processed:", result.records_processed ?? result.records_scanned);
        console.log("- Tasks executed:");
        (result.tasks || []).forEach((t: any) => console.log(`  - ${t.name}: ${t.records_inserted} inserted`));

        // 4. Verification
        const condCount = await db.query("SELECT COUNT(*) as count FROM omop_condition_occurrence");
        const measCount = await db.query("SELECT COUNT(*) as count FROM omop_measurement");

        console.log(`Verified DB Counts: Condition=${condCount[0].count}, Measurement=${measCount[0].count}`);

        if (condCount[0].count === 50 && measCount[0].count === 50) {
            console.log("✅ High-Throughput ETL Pipeline Test Passed.");
        } else {
            console.log("❌ High-Throughput ETL Pipeline Test Failed (Count Mismatch).");
        }

    } catch (e: any) {
        console.error("❌ Test Failed:", e.message);
    }
}

testPipeline().catch(console.error);
