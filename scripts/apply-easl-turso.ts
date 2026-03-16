import { createClient } from "@libsql/client";
import Database from "better-sqlite3";
import path from "path";

async function apply() {
    console.log("[TURSO] Starting Dynamic Schema Application...");

    // Turso client setup from env
    const client = createClient({
        url: process.env.TURSO_DATABASE_URL!,
        authToken: process.env.TURSO_AUTH_TOKEN!,
    });

    const localDbPath = path.join(process.cwd(), "helix.db");
    const localDb = new Database(localDbPath);

    // 1. Discover all tables from local database
    const tables = localDb.prepare("SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all() as { name: string, sql: string }[];

    console.log(`[TURSO] Found ${tables.length} tables in local database to apply.`);

    const ddlStatements = tables.map(t => {
        // Use CREATE TABLE IF NOT EXISTS to be safe
        return t.sql.replace(/CREATE TABLE/i, 'CREATE TABLE IF NOT EXISTS');
    });

    // 2. Apply all schemas in a batch
    console.log("[TURSO] Applying schemas to Turso...");
    try {
        await client.batch(ddlStatements, "write");
        console.log("  ✅ All table schemas ensured on Turso.");
    } catch (error: any) {
        console.warn("  ⚠️ Batch schema application failed, retrying one-by-one:", error.message);
        for (const sql of ddlStatements) {
            try {
                await client.execute(sql);
            } catch (innerError: any) {
                console.error(`  ❌ Failed to apply schema:`, innerError.message);
            }
        }
    }

    console.log("[TURSO] Schema application complete.\n");
}

apply().catch(error => {
    console.error("[TURSO] Fatal error during schema application:", error);
    process.exit(1);
});
