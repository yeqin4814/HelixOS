/**
 * OMOP Lineage Explorer Test
 * Verifies that OMOP records can be traced back to staging source and AI rationale.
 */

import { omopAdapter } from "@/lib/adapters/omopConverter";
import { db } from "@/lib/db";
import { logger } from "@/packages/core/agents/src/voltagent-config";

async function testLineage() {
    console.log("--- Starting OMOP Lineage Explorer Test ---");

    try {
        // 1. Setup Staging Table
        const stagingTable = "staging_test_lineage";
        await db.execute(`DROP TABLE IF EXISTS ${stagingTable}`);
        await db.execute(`CREATE TABLE ${stagingTable} (internal_id INTEGER PRIMARY KEY AUTOINCREMENT, patient_id TEXT, clinical_date TEXT, lab_test TEXT, lab_value REAL)`);
        
        // 2. Insert Sample Staging Row
        await db.execute(`INSERT INTO ${stagingTable} (patient_id, clinical_date, lab_test, lab_value) VALUES (?, ?, ?, ?)`, 
            ["P100", "2024-01-01", "HbA1c", 6.5]);
        
        const stagingRows = await db.query(`SELECT * FROM ${stagingTable}`);
        const stagingId = stagingRows[0].internal_id;

        // 3. Mock Rationale
        await db.execute(`CREATE TABLE IF NOT EXISTS concept_rationale (
            rationale_id INTEGER PRIMARY KEY AUTOINCREMENT,
            source_code TEXT,
            target_concept_id INTEGER,
            target_concept_name TEXT,
            llm_rationale TEXT,
            hitl_status TEXT,
            themis_domain_routing TEXT,
            model_version TEXT,
            prompt_id TEXT,
            audit_link TEXT
        )`);

        await db.execute(`INSERT INTO concept_rationale (source_code, target_concept_id, target_concept_name, llm_rationale, hitl_status, themis_domain_routing, model_version)
            VALUES (?, ?, ?, ?, ?, ?, ?)`, 
            ["HbA1c", 3004410, "Hemoglobin A1c", "Semantic match to LOINC via RAG", "APPROVED", "Measurement", "Helix_v1"]);

        // 4. Provision Target Schema and execute a controlled insert
        await omopAdapter.provisionTargetSchema();
        
        // Manual insert into omop_measurement with lineage
        await db.execute(`INSERT INTO omop_measurement (person_id, measurement_concept_id, measurement_date, value_as_number, measurement_source_value, measurement_type_concept_id, source_lineage_id)
            VALUES (?, ?, ?, ?, ?, ?, ?)`, [1, 3004410, "2024-01-01", 6.5, "HbA1c", 5001, stagingId]);

        const measurementRows = await db.query(`SELECT * FROM omop_measurement LIMIT 1`);
        const measurementId = measurementRows[0].measurement_id;

        // 5. Test Lineage Explorer
        console.log(`Testing lineage for measurement_id: ${measurementId}`);
        const lineage = await omopAdapter.getLineage("omop_measurement", Number(measurementId), stagingTable);

        console.log("Provenance Trace Successful:");
        console.log("- Gold Record Concept ID:", lineage.gold_record.measurement_concept_id);
        console.log("- Source Staging Data (Date):", lineage.source_staging.clinical_date);
        console.log("- AI Rationale:", lineage.mapping_audit.llm_rationale);
        console.log("- Lineage Verified:", lineage.lineage_verified);

        if (lineage.lineage_verified && lineage.mapping_audit.model_version === "Helix_v1") {
            console.log("✅ Lineage verification passed.");
        } else {
            console.log("❌ Lineage verification failed.");
        }

    } catch (e: any) {
        console.error("❌ Test Failed:", e.message);
    }
}

testLineage().catch(console.error);
