
import { db } from "@/lib/db/index";
import { declarativeEngine } from "@/lib/etl/declarative-engine";

async function testStability() {
    console.log("--- Testing OMOP ID Stability & Re-runs ---");
    
    // 1. Setup Infrastructure (First time)
    await db.execute(`DROP TABLE IF EXISTS staging_test`);
    await db.execute(`DROP TABLE IF EXISTS omop_person`);
    await db.execute(`DROP TABLE IF EXISTS omop_visit_occurrence`);
    await db.execute(`DROP TABLE IF EXISTS omop_id_mapping`);
    
    await db.execute(`CREATE TABLE staging_test (internal_id INTEGER PRIMARY KEY, patient_id TEXT, visit_id TEXT, val TEXT)`);
    await db.execute(`CREATE TABLE omop_person (person_id INTEGER PRIMARY KEY AUTOINCREMENT, person_source_value TEXT, source_lineage_id INTEGER)`);
    await db.execute(`CREATE TABLE omop_visit_occurrence (visit_occurrence_id INTEGER PRIMARY KEY AUTOINCREMENT, person_id INTEGER, visit_source_value TEXT, source_lineage_id INTEGER, visit_occurrence_type_concept_id INTEGER)`);
    await db.execute(`CREATE TABLE omop_id_mapping (target_table TEXT, source_table TEXT, source_id TEXT, target_id INTEGER, mapping_type TEXT, PRIMARY KEY(target_table, source_table, source_id))`);

    const manifest: any = {
        manifest_id: 'stability_test',
        source_table: 'staging_test',
        steps: [
            {
                target_table: 'omop_person',
                target_id_column: 'person_id',
                pk_mapping_source: 'patient_id',
                mappings: { person_source_value: 'patient_id' }
            }
        ]
    };

    // PHASE 1: Initial Load
    console.log("\n>>> PHASE 1: Initial Load (P1, P2)");
    await db.execute(`INSERT INTO staging_test (patient_id, val) VALUES ('P1', 'Initial'), ('P2', 'Initial')`);
    await declarativeEngine.executeManifest(manifest, new Map(), new Map());
    
    console.log("Person mapping Table after Phase 1:");
    console.table(await db.query(`SELECT * FROM omop_id_mapping`));

    // PHASE 2: Incremental Load (Add P3, Duplicate P1)
    console.log("\n>>> PHASE 2: Incremental Load (Add P3, Duplicate P1)");
    // Clear staging for incremental batch
    await db.execute(`DELETE FROM staging_test`);
    await db.execute(`INSERT INTO staging_test (patient_id, val) VALUES ('P1', 'Duplicate'), ('P3', 'New')`);
    
    const result2 = await declarativeEngine.executeManifest(manifest, new Map(), new Map());
    console.log("Phase 2 Result:", JSON.stringify(result2, null, 2));

    console.log("\nID Mappings Table (Should have P1:1, P2:2, P3:3):");
    console.table(await db.query(`SELECT * FROM omop_id_mapping ORDER BY target_id`));

    console.log("\nPerson Table (Should have 3 entries total, P1 should NOT be duplicated):");
    const persons = await db.query(`SELECT * FROM omop_person`);
    console.table(persons);

    if (persons.length === 3) {
        console.log("✅ SUCCESS: Stability and De-duplication verified.");
    } else {
        console.error("❌ FAILURE: Expected 3 persons, but found " + persons.length);
    }
}

testStability().catch(console.error);
