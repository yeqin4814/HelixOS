import { db } from "../lib/db";
import path from "path";
import Database from "better-sqlite3";

async function sync() {
    console.log("[SYNC] Starting EASL Sync to Turso...");

    const localDbPath = path.join(process.cwd(), "helix.db");
    const localDb = new Database(localDbPath);

    const tables = [
        "context_nodes",
        "easl_audit_logs",
        "workspace_guides",
        "agent_commitments",
        "memory_fragments",
        "semantic_models",
        "entity_definitions",
        "field_definitions",
        "entity_relationships",
        "business_glossary",
        "data_quality_rules",
        "classification_tags",
        "metadata_versions",
        "hcp_directory",
        "hcp_interactions",
        "synthea_patients",
        "synthea_encounters",
        "synthea_conditions"
    ];

    for (const table of tables) {
        console.log(`[SYNC] Syncing table: ${table}`);

        // 1. Create table on Turso if it doesn't exist
        const schema = localDb.prepare(`SELECT sql FROM sqlite_master WHERE type='table' AND name='${table}'`).get() as any;
        if (schema && schema.sql) {
            await db.execute(schema.sql.replace('CREATE TABLE', 'CREATE TABLE IF NOT EXISTS'));
        }

        // 2. Fetch data from local
        const rows = localDb.prepare(`SELECT * FROM ${table}`).all() as Record<string, any>[];
        console.log(`[SYNC] Found ${rows.length} rows in ${table}`);

        if (rows.length === 0) continue;

        // 3. Insert into Turso in batches
        const batchSize = 50;
        for (let i = 0; i < rows.length; i += batchSize) {
            const batch = rows.slice(i, i + batchSize);
            const records = batch.map(row => {
                const keys = Object.keys(row);
                const values = Object.values(row);
                const placeholders = keys.map(() => '?').join(', ');
                return {
                    sql: `INSERT OR REPLACE INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`,
                    args: values
                };
            });

            await db.batch(records);
            console.log(`[SYNC]   Progress: ${i}/${rows.length}`);
        }
    }

    console.log("[SYNC] EASL Sync complete.");
}

sync().catch(console.error);
