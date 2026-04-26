import { declarativeEngine } from "@/lib/etl/declarative-engine.js";
import { csvLoader } from "@/lib/etl/csv-loader.js";
import { db } from "@/lib/db/index.js";
import { ETLManifest } from "@/lib/etl/manifest-schema.js";
import { QualityChecker } from "@/lib/etl/QualityChecker";
import path from "path";

async function runPilotSyntheaIngestion() {
    console.log(">>> PILOT: SYNTHEA-TO-OMOP HARDENED INGESTION");

    const dataPath = path.resolve("data/test_ingestion/extract_2/csv");
    
    // 1. Load Data into Staging
    await csvLoader.load(path.join(dataPath, "patients.csv"), "staging_synthea_patients");
    await csvLoader.load(path.join(dataPath, "conditions.csv"), "staging_synthea_clinical");

    // 2. Clear OMOP Tables for fresh start
    await db.execute("DELETE FROM omop_id_mapping WHERE target_table = 'omop_person_synthea' OR target_table = 'omop_condition_occurrence_synthea'");

    await db.execute("DROP TABLE IF EXISTS omop_person_synthea");
    await db.execute("CREATE TABLE omop_person_synthea (person_id INTEGER PRIMARY KEY, person_source_value TEXT, gender_source_value TEXT, gender_concept_id INTEGER, year_of_birth INTEGER, race_source_value TEXT, race_concept_id INTEGER, ethnicity_source_value TEXT, ethnicity_concept_id INTEGER, source_lineage_id INTEGER)");
    
    await db.execute("DROP TABLE IF EXISTS omop_condition_occurrence_synthea");
    await db.execute("CREATE TABLE omop_condition_occurrence_synthea (condition_occurrence_id INTEGER PRIMARY KEY, person_id INTEGER, visit_occurrence_id INTEGER, condition_source_value TEXT, condition_concept_id INTEGER, condition_type_concept_id INTEGER, condition_start_date TEXT, condition_end_date TEXT, source_lineage_id INTEGER)");

    // Define Manifest for Synthea
    const syntheaManifest: ETLManifest = {
        version: "2.0",
        manifest_id: "SYNTHEA_PILOT_STAGED",
        description: "Hardened Synthea-to-OMOP pipeline",
        stages: {
            landing: [
                { target_staging_table: "staging_synthea_patients" },
                { target_staging_table: "staging_synthea_clinical" }
            ],
            transformation: {
                steps: [
                    {
                        source_table: "staging_synthea_patients",
                        target_table: "omop_person_synthea",
                        target_id_column: "person_id",
                        pk_mapping_source: "Id", // Synthea column is 'Id'
                        deduplicate: true,
                        mappings: {
                            gender_source_value: "GENDER",
                            year_of_birth: "$SOURCE_COL:BIRTHDATE", // Extraction from date string handled by engine
                            person_source_value: "Id",
                            race_source_value: "RACE",
                            ethnicity_source_value: "ETHNICITY"
                        }
                    },
                    {
                        source_table: "staging_synthea_clinical",
                        target_table: "omop_condition_occurrence_synthea",
                        target_id_column: "condition_occurrence_id",
                        deduplicate: false,
                        domain_id: "Condition",
                        mappings: {
                            person_id: "$ID_LOOKUP(omop_person_synthea, PATIENT)",
                            condition_source_value: "DESCRIPTION",
                            condition_concept_id: "$TARGET_CONCEPT_ID",
                            condition_start_date: "START",
                            condition_end_date: "STOP"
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
            circuit_breaker: false
        }
    };

    console.log(">>> TRANSFORMING STAGED DATA...");
    const resConditions = await declarativeEngine.execute(syntheaManifest);

    console.log(">>> FINAL DQD REPORT (Synthea Pilot):");
    console.table((resConditions as any).validation.details);

    const personCount = (await db.query("SELECT COUNT(*) as count FROM omop_person_synthea"))[0].count;
    const conditionCount = (await db.query("SELECT COUNT(*) as count FROM omop_condition_occurrence_synthea"))[0].count;
    
    console.log(`>>> INGESTION STATS:`);
    console.log(`   - Standardized Patients: ${personCount}`);
    console.log(`   - Standardized Conditions: ${conditionCount}`);

    // Verify a sample
    const sample = await db.query("SELECT p.person_source_value, c.condition_source_value, c.condition_concept_id FROM omop_person_synthea p JOIN omop_condition_occurrence_synthea c ON p.person_id = c.person_id LIMIT 5");
    console.log(">>> DATA SAMPLE (OMOP V5.4):");
    console.table(sample);

    // --- GENOMIC CDM TEST CASE ---
    console.log("\n>>> TESTING GENOMIC CDM EXTENSION...");
    await db.execute("DROP TABLE IF EXISTS VARIANT_OCCURRENCE");
    await db.execute(`CREATE TABLE VARIANT_OCCURRENCE (
        variant_occurrence_id INTEGER PRIMARY KEY,
        person_id INTEGER,
        variant_source_value TEXT,
        vaf REAL
    )`);

    // Insert mock genomic data: one valid, one invalid (vaf > 1)
    await db.execute("INSERT INTO VARIANT_OCCURRENCE (person_id, variant_source_value, vaf) VALUES (1, 'BRAF V600E', 0.45)");
    await db.execute("INSERT INTO VARIANT_OCCURRENCE (person_id, variant_source_value, vaf) VALUES (2, 'KRAS G12D', 1.25)"); // Invalid

    console.log(">>> RUNNING GENOMIC DQD CHECKS...");
    const genomicQualityResults = await QualityChecker.check("VARIANT_OCCURRENCE", ["vaf"]);
    console.table(genomicQualityResults.filter((r: any) => r.status === 'FAIL').map((r: any) => ({
        column: r.column,
        type: r.type,
        status: r.status,
        message: r.message
    })));

    if (genomicQualityResults.some((r: any) => r.type === 'PLAUSIBILITY_GENOMIC' && r.status === 'FAIL')) {
        console.log(">>> [SUCCESS] Genomic Data Rule correctly flagged invalid VAF.");
    } else {
        console.warn(">>> [FAIL] Genomic Data Rule missed invalid VAF.");
    }
}

runPilotSyntheaIngestion().catch(console.error);
