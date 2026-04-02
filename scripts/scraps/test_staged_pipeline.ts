import { declarativeEngine } from "./lib/etl/declarative-engine.js";
import { db } from "./lib/db/index.js";
import { ETLManifest } from "./lib/etl/manifest-schema.js";

async function runStagedPipelineTest() {
    console.log(">>> INITIALIZING STAGED PIPELINE TEST (Full Workflow + DQD)");
    
    // 1. Reset Tables
    await db.execute("CREATE TABLE IF NOT EXISTS staging_patients (internal_id INTEGER, patient_id TEXT, gender TEXT, birth_date TEXT)");
    await db.execute("DROP TABLE IF EXISTS omop_person");
    await db.execute("CREATE TABLE omop_person (person_id INTEGER PRIMARY KEY, person_source_value TEXT, gender_source_value TEXT, gender_concept_id INTEGER, year_of_birth INTEGER, source_lineage_id INTEGER)");
    
    await db.execute("DROP TABLE IF EXISTS omop_condition_occurrence");
    await db.execute("DROP TABLE IF EXISTS omop_condition_occurrence");
    await db.execute("CREATE TABLE omop_condition_occurrence (condition_occurrence_id INTEGER PRIMARY KEY, person_id INTEGER, visit_occurrence_id INTEGER, condition_source_value TEXT, condition_concept_id INTEGER, condition_type_concept_id INTEGER, condition_start_date TEXT, condition_end_date TEXT, source_lineage_id INTEGER)");
    
    await db.execute("DROP TABLE IF EXISTS omop_visit_occurrence");
    await db.execute("CREATE TABLE omop_visit_occurrence (visit_occurrence_id INTEGER PRIMARY KEY, person_id INTEGER, visit_source_value TEXT, visit_concept_id INTEGER, visit_start_date TEXT, visit_end_date TEXT, source_lineage_id INTEGER)");
    
    await db.execute("DROP TABLE IF EXISTS omop_id_mapping");
    await db.execute("CREATE TABLE omop_id_mapping (target_table TEXT, source_table TEXT, source_id TEXT, target_id INTEGER, mapping_type TEXT, PRIMARY KEY(target_table, source_table, source_id))");
    
    await db.execute("DELETE FROM staging_patients");
    
    // 2. Setup Staging Data
    await db.execute("DROP TABLE IF EXISTS staging_clinical");
    await db.execute("CREATE TABLE staging_clinical (internal_id INTEGER PRIMARY KEY, patient_id TEXT, visit_id TEXT, code TEXT, type TEXT, date TEXT)");
    await db.execute("DELETE FROM staging_clinical");
    
    // P100 & P200 are valid patients
    await db.execute(`
        INSERT INTO staging_patients (internal_id, patient_id, gender, birth_date)
        VALUES 
        (101, 'P100', 'M', '1980-01-01'),
        (102, 'P200', 'F', '1990-05-05')
    `);

    // Add a mix of valid records and invalid ones (P999 does not exist)
    await db.execute(`
        INSERT INTO staging_clinical (patient_id, visit_id, code, type, date)
        VALUES 
        ('P100', 'V10', 'AF', 'CONDITION', '2023-01-01'),
        ('P100', 'V10', 'HTN', 'CONDITION', '2023-01-02'),
        ('P200', 'V20', 'DM2', 'CONDITION', '2023-02-01'),
        ('P999', 'V99', 'UNK', 'CONDITION', '2023-12-31')
    `);

    // 3. Define Staged Manifest (v2.0)
    const stagedManifest: ETLManifest = {
        version: "2.0",
        manifest_id: "HEART_PILOT_STAGED",
        description: "Hardened staged pipeline for heart study",
        stages: {
            landing: [
                { target_staging_table: "staging_patients" },
                { target_staging_table: "staging_clinical" }
            ],
            transformation: {
                steps: [
                    {
                        target_table: "omop_person",
                        target_id_column: "person_id",
                        pk_mapping_source: "patient_id",
                        deduplicate: true,
                        mappings: {
                            gender_source_value: "gender",
                            year_of_birth: "$SOURCE_COL:birth_date",
                            person_source_value: "patient_id"
                        }
                    },
                    {
                        target_table: "omop_condition_occurrence",
                        target_id_column: "condition_occurrence_id",
                        pk_mapping_source: "internal_id",
                        deduplicate: false,
                        domain_id: "Condition",
                        mappings: {
                            person_id: "$ID_LOOKUP(omop_person, patient_id)",
                            condition_source_value: "code",
                            condition_concept_id: "$TARGET_CONCEPT_ID"
                        }
                    }
                ],
                stable_id_mapping: true
            },
            standardization: {
                terminology_source: "OHDSI_CONCEPT",
                auto_map_concepts: true,
                themis_validation: true
            }
        },
        options: {
            batch_size: 5000,
            parallelism: 4,
            skip_duplicates: true,
            circuit_breaker: false // Keep going even if one stage has issues to see DQD
        }
    };

    console.log(">>> EXECUTING UNIFIED STAGED PIPELINE (Multi-Source)");
    
    // Note: In real scenarios, 'execute' would handle landing too.
    // For this test, we run the transformation for each source separately as a simplification or we call execute with a focus.
    
    // Actually, let's just use the 'execute' method directly.
    // However, executeTransformationStage needs context.source_table.
    // In a multi-source landing, the engine needs to know which source table to use for which step.
    
    // Let's refine DeclarativeEngine to support 'source_table' per Step if needed, 
    // but for now we run it twice to mock the sequencer.
    
    const results: any = {};
    
    // Stage 1: Landing (Mocked by DB setup above)
    
    // Stage 2: Transformation (Run for both tables)
    results.patients = await declarativeEngine.execute(stagedManifest, { source_table: "staging_patients" });
    results.clinical = await declarativeEngine.execute(stagedManifest, { source_table: "staging_clinical" });

    console.log(">>> PIPELINE COMPLETED. RESULTS:");
    console.log(JSON.stringify(results.clinical, null, 2));

    // 4. Verify DQD Results
    const validation = results.clinical.verification;
    console.log(">>> DQD VALIDATION REPORT:");
    console.table(validation.details);

    if (validation.failures > 0) {
        console.log(`✅ TEST SUCCESS: DQD correctly identified ${validation.failures} failures.`);
        // Expected failure: P999 in condition_occurrence has person_id = null
    } else {
        console.error("❌ TEST FAILURE: DQD missed issues!");
    }

    console.log(">>> VERIFIED PERSONS:");
    console.table(await db.query("SELECT * FROM omop_person"));

    console.log(">>> VERIFIED CONDITIONS:");
    console.table(await db.query("SELECT * FROM omop_condition_occurrence"));
}

runStagedPipelineTest().catch(console.error);
