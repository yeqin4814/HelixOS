import { db } from "../../lib/db";
import path from "path";
import Database from "better-sqlite3";

async function sync() {
    console.log("[SYNC] Starting Dynamic Database Sync to Turso...");

    const localDbRawPath = process.env.DB_PATH || "file:helix.db";
    const localDbPath = localDbRawPath.startsWith("file:") 
        ? path.join(process.cwd(), localDbRawPath.replace("file:", ""))
        : path.join(process.cwd(), localDbRawPath);
    
    console.log(`[SYNC] Connecting to local source: ${localDbPath}`);
    const localDb = new Database(localDbPath);

    // 1. Get all tables from local database
    const tables = localDb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all() as { name: string }[];
    const tableNames = tables.map(t => t.name);

    console.log(`[SYNC] Found ${tableNames.length} tables in local database: ${tableNames.join(", ")}`);

    for (const table of tableNames) {
        console.log(`\n[SYNC] Processing table: ${table}`);

        // 2. Get table schema (DDL)
        const schemaResult = localDb.prepare(`SELECT sql FROM sqlite_master WHERE type='table' AND name='${table}'`).get() as { sql: string };
        if (!schemaResult || !schemaResult.sql) {
            console.warn(`[SYNC]   Could not find schema for table ${table}. Skipping.`);
            continue;
        }

        // 3. Create table on Turso if it doesn't exist
        // Note: We use CREATE TABLE IF NOT EXISTS to avoid errors if the table already exists but might have different columns.
        // For a more advanced sync, we'd handle alter tables, but for now we ensure existence.
        const cleanDDL = schemaResult.sql
            .replace(/CREATE TABLE/i, 'CREATE TABLE IF NOT EXISTS')
            .replace(/CREATE VIRTUAL TABLE/i, 'CREATE VIRTUAL TABLE IF NOT EXISTS');
        
        try {
            await db.execute(cleanDDL);
            console.log(`[SYNC]   Ensured table schema exists on Turso.`);
        } catch (error: any) {
            if (error.message.includes("already exists")) {
                console.log(`[SYNC]   Table already exists on Turso. Proceeding to sync data.`);
            } else {
                throw error;
            }
        }

        // 4. Fetch data from local
        const rows = localDb.prepare(`SELECT * FROM ${table}`).all() as Record<string, any>[];
        console.log(`[SYNC]   Found ${rows.length} rows in ${table}`);

        if (rows.length === 0) continue;

        // 5. Insert into Turso in batches
        const batchSize = 100;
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

            try {
                await db.batch(records);
                console.log(`[SYNC]     Batched: ${i + batch.length}/${rows.length}`);
            } catch (error: any) {
                console.error(`[SYNC]     Batch failed for table ${table} at offset ${i}:`, error.message);
                // Fallback to one-by-one for this batch if needed
                for (const record of records) {
                    try {
                        await db.execute(record.sql, record.args);
                    } catch (innerError: any) {
                        console.error(`[SYNC]       Single insert failed:`, innerError.message);
                    }
                }
            }
        }
    }

    console.log("\n[SYNC] Dynamic Database Sync complete.");
}

sync().catch(error => {
    console.error("[SYNC] Fatal error during sync:", error);
    process.exit(1);
});
