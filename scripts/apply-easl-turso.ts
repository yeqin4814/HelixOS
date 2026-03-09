import { createClient } from "@libsql/client";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

// Load env
const envFile = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf-8');
for (const line of envFile.split('\n')) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m) process.env[m[1].trim()] = m[2].trim();
}

const client = createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
});

// Inline CREATE TABLE statements (no FK constraints to avoid ordering issues)
const DDL = [
    `CREATE TABLE IF NOT EXISTS context_nodes (id TEXT PRIMARY KEY, type TEXT, name TEXT NOT NULL, description TEXT, status TEXT, metadata TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS workspace_guides (id TEXT PRIMARY KEY, topic TEXT NOT NULL, content TEXT NOT NULL, author TEXT, last_updated DATETIME DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS semantic_models (id TEXT PRIMARY KEY, name TEXT NOT NULL, definition TEXT NOT NULL, ontology_standard TEXT, ontology_path TEXT, hdo_curie TEXT, status TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS memory_fragments (id TEXT PRIMARY KEY, tier TEXT, session_id TEXT, agent_id TEXT NOT NULL, content TEXT NOT NULL, embedding BLOB, score REAL DEFAULT 1.0, fact_check_status TEXT, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS agent_commitments (id TEXT PRIMARY KEY, source_agent_id TEXT NOT NULL, target_agent_id TEXT NOT NULL, commitment TEXT NOT NULL, status TEXT, due_date DATETIME, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS easl_audit_logs (id TEXT PRIMARY KEY, requestor_id TEXT NOT NULL, action TEXT NOT NULL, decisions TEXT, timing INTEGER, audit_trail_hash TEXT, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS entity_definitions (id TEXT PRIMARY KEY, name TEXT NOT NULL, api_name TEXT NOT NULL UNIQUE, description TEXT, source_table TEXT NOT NULL, primary_key TEXT NOT NULL, status TEXT, owner TEXT, domain TEXT, quality_score REAL, tags TEXT, metadata TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS business_glossary (id TEXT PRIMARY KEY, term TEXT NOT NULL, abbreviation TEXT, definition TEXT NOT NULL, domain TEXT, steward TEXT NOT NULL, synonyms TEXT, related_terms TEXT, status TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS classification_tags (id TEXT PRIMARY KEY, category TEXT NOT NULL, label TEXT NOT NULL, color TEXT, description TEXT, parent_id TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS field_definitions (id TEXT PRIMARY KEY, entity_id TEXT NOT NULL, name TEXT NOT NULL, api_name TEXT NOT NULL, data_type TEXT NOT NULL, is_pii BOOLEAN DEFAULT 0, nullable BOOLEAN DEFAULT 1, default_value TEXT, validation_rule TEXT, glossary_term_id TEXT, semantic_tag TEXT, description TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, UNIQUE(entity_id, api_name))`,
    `CREATE TABLE IF NOT EXISTS entity_relationships (id TEXT PRIMARY KEY, source_entity_id TEXT NOT NULL, target_entity_id TEXT NOT NULL, type TEXT, join_key TEXT NOT NULL, description TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS data_quality_rules (id TEXT PRIMARY KEY, entity_id TEXT NOT NULL, field_id TEXT, dimension TEXT NOT NULL, rule_name TEXT NOT NULL, rule_expression TEXT NOT NULL, threshold REAL NOT NULL DEFAULT 90.0, current_score REAL, last_evaluated DATETIME, status TEXT DEFAULT 'ACTIVE', created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS metadata_versions (id TEXT PRIMARY KEY, target_id TEXT NOT NULL, target_type TEXT NOT NULL, change_type TEXT NOT NULL, changed_by TEXT NOT NULL, change_summary TEXT NOT NULL, previous_value TEXT, new_value TEXT, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS hcp_directory (id TEXT PRIMARY KEY, name TEXT NOT NULL, specialty TEXT, region TEXT, adoption_tier TEXT)`,
    `CREATE TABLE IF NOT EXISTS hcp_interactions (id TEXT PRIMARY KEY, hcp_id TEXT NOT NULL, date TEXT, type TEXT, sentiment REAL)`,
    `CREATE TABLE IF NOT EXISTS synthea_patients (id TEXT PRIMARY KEY, birthdate TEXT, SSN TEXT, first TEXT, last TEXT, gender TEXT, address TEXT, city TEXT, state TEXT, zip TEXT)`,
    `CREATE TABLE IF NOT EXISTS synthea_encounters (id TEXT PRIMARY KEY, start TEXT, stop TEXT, patient_id TEXT, provider_id TEXT, payer_id TEXT, encounter_class TEXT, code TEXT, description TEXT)`,
    `CREATE TABLE IF NOT EXISTS synthea_conditions (id TEXT PRIMARY KEY, start TEXT, stop TEXT, patient_id TEXT, encounter_id TEXT, code TEXT, description TEXT)`
];

// Tables to sync, in dependency order
const SYNC_TABLES = [
    "entity_definitions", "business_glossary", "classification_tags",
    "field_definitions", "entity_relationships",
    "data_quality_rules", "metadata_versions",
    "hcp_directory", "hcp_interactions",
    "synthea_patients", "synthea_encounters", "synthea_conditions"
];

async function run() {
    // Step 1: Apply DDL via batch
    console.log("[TURSO] Applying schema (batch)...");
    try {
        await client.batch(DDL.map(sql => sql), "write");
        console.log("  All tables created.");
    } catch (e: any) {
        console.error("  Batch DDL failed, trying one-by-one:", e.message.substring(0, 80));
        for (const sql of DDL) {
            try { await client.execute(sql); } catch { }
        }
    }

    // Step 2: Sync data using batch inserts (much faster)
    console.log("[TURSO] Syncing data from local DB...");
    const localDb = new Database(path.join(process.cwd(), "helix.db"));

    for (const table of SYNC_TABLES) {
        const rows = localDb.prepare(`SELECT * FROM ${table}`).all() as Record<string, any>[];
        if (rows.length === 0) { console.log(`  ${table}: 0 rows`); continue; }

        const stmts = rows.map(row => {
            const keys = Object.keys(row);
            const values = Object.values(row);
            return { sql: `INSERT OR REPLACE INTO ${table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`, args: values };
        });

        try {
            await client.batch(stmts, "write");
            console.log(`  ${table}: ${rows.length} rows synced`);
        } catch (e: any) {
            console.error(`  ${table}: BATCH FAIL - ${e.message.substring(0, 80)}`);
            // Fallback to one-by-one
            let ok = 0;
            for (const s of stmts) {
                try { await client.execute(s); ok++; } catch { }
            }
            console.log(`  ${table}: ${ok}/${rows.length} rows (fallback)`);
        }
    }

    // Step 3: Verify
    console.log("\n[TURSO] Verification:");
    for (const t of SYNC_TABLES) {
        const r = await client.execute(`SELECT COUNT(*) as cnt FROM ${t}`);
        console.log(`  ${t}: ${(r.rows[0] as any).cnt} rows`);
    }
    console.log("[TURSO] Done.");
    process.exit(0);
}

// Auto-timeout after 5 minutes
setTimeout(() => { console.error("[TURSO] TIMEOUT after 300s"); process.exit(1); }, 300000);

run().catch(e => { console.error("[TURSO] Fatal:", e.message); process.exit(1); });
