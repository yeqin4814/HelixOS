
import { db } from "@/lib/db/index";
import { declarativeEngine } from "@/lib/etl/declarative-engine";

async function testIdMapping() {
    console.log("--- Testing OMOP ID Mapping & Sequence Generation ---");
    
    // 1. Setup Staging Data
    await db.execute(`DROP TABLE IF EXISTS staging_test`);
    await db.execute(`CREATE TABLE staging_test (internal_id INTEGER PRIMARY KEY, patient_id TEXT, visit_id TEXT, val TEXT)`);
    await db.execute(`INSERT INTO staging_test (patient_id, visit_id, val) VALUES ('P1', 'V1', 'A'), ('P1', 'V2', 'B'), ('P2', 'V1', 'C')`);

    // 2. Setup Target Tables
    await db.execute(`DROP TABLE IF EXISTS omop_person`);
    await db.execute(`DROP TABLE IF EXISTS omop_visit_occurrence`);
    await db.execute(`DROP TABLE IF EXISTS omop_id_mapping`);
    await db.execute(`CREATE TABLE omop_person (person_id INTEGER PRIMARY KEY AUTOINCREMENT, person_source_value TEXT, source_lineage_id INTEGER)`);
    await db.execute(`CREATE TABLE omop_visit_occurrence (visit_occurrence_id INTEGER PRIMARY KEY AUTOINCREMENT, person_id INTEGER, visit_source_value TEXT, source_lineage_id INTEGER, visit_occurrence_type_concept_id INTEGER)`);
    await db.execute(`CREATE TABLE omop_id_mapping (target_table TEXT, source_table TEXT, source_id TEXT, target_id INTEGER, mapping_type TEXT, PRIMARY KEY(target_table, source_table, source_id))`);

    const manifest: any = {
        manifest_id: 'test_manifest',
        source_table: 'staging_test',
        steps: [
            {
                target_table: 'omop_person',
                target_id_column: 'person_id',
                pk_mapping_source: 'patient_id',
                mappings: { person_source_value: 'patient_id' }
            },
            {
                target_table: 'omop_visit_occurrence',
                target_id_column: 'visit_occurrence_id',
                pk_mapping_source: 'visit_id',
                mappings: {
                    person_id: '$ID_LOOKUP(omop_person, patient_id)',
                    visit_source_value: 'visit_id'
                }
            }
        ]
    };

    console.log("Executing Manifest...");
    const result = await declarativeEngine.executeManifest(manifest, new Map(), new Map());
    console.log("Result:", JSON.stringify(result, null, 2));

    // 3. Verify Mapping Table
    const mappings = await db.query(`SELECT * FROM omop_id_mapping`);
    console.log("\nID Mappings stored:");
    console.table(mappings);

    // 4. Verify Sequences
    console.log("\nPerson Table:");
    console.table(await db.query(`SELECT * FROM omop_person`));

    console.log("\nVisit Table (Check foreign key linkage):");
    console.table(await db.query(`SELECT * FROM omop_visit_occurrence`));
}

testIdMapping().catch(console.error);
