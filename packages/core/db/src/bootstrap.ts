import { IDatabase } from "./types";
import { v4 as uuidv4 } from "uuid";


let isInitialized = false;
const tableCache = new Set<string>();

/**
 * Ensures all Research Notebook tables exist and are up to date.
 * Optimized for production: 
 * 1. Uses a process-level flag to avoid redundant checks on warm starts.
 * 2. Batches DDL statements to minimize RTT (Round Trip Time) with remote DBs.
 */
export async function ensureResearchSchema(db: IDatabase) {
    if (isInitialized) return;

    try {
        // Quick check for the main table to avoid heavy bootstrap
        if (tableCache.has('research_notebooks')) {
            isInitialized = true;
            return;
        }

        const existingTables = await db.query("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'research_%'") as { name: string }[];
        existingTables.forEach(t => tableCache.add(t.name));

        if (tableCache.has('research_notebooks')) {
            isInitialized = true;
            return;
        }

        console.log("[DB] Initializing research schema...");
        const start = Date.now();

        // Check if we are already initialized in the DB itself
        const check = await db.query("SELECT name FROM sqlite_master WHERE type='table' AND name='research_notebooks'");
        if (check.length > 0) {
            console.log(`[DB] Schema already present (verified in ${Date.now() - start}ms)`);
            isInitialized = true;
            return;
        }

        // 1. Batch create all tables to save network round trips
        const tables = [
            `CREATE TABLE IF NOT EXISTS research_notebooks (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                native_metadata TEXT,
                intent_manifest TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS research_findings (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                title TEXT NOT NULL,
                type TEXT,
                source TEXT,
                year INTEGER,
                findings TEXT,
                entities TEXT,
                url TEXT,
                vault_type TEXT DEFAULT 'personal',
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS research_notes (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                source_type TEXT NOT NULL,
                source_label TEXT,
                source_url TEXT,
                file_name TEXT,
                mime_type TEXT,
                native_metadata TEXT,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS research_wiki_sections (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                source_ids TEXT,
                agent_id TEXT,
                synthesis_type TEXT DEFAULT 'SUMMARY',
                confidence_score REAL DEFAULT 1.0,
                uncertainty_notes TEXT,
                reasoning TEXT,
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS research_kg_edges (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                from_id TEXT NOT NULL,
                to_id TEXT NOT NULL,
                role TEXT NOT NULL,
                confidence REAL DEFAULT 1.0,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS research_ingestion_sources (
                id TEXT PRIMARY KEY,
                notebook_id TEXT NOT NULL,
                file_name TEXT NOT NULL,
                mime_type TEXT NOT NULL,
                source_type TEXT NOT NULL,
                page_count INTEGER,
                char_count INTEGER,
                extraction_method TEXT,
                extraction_quality TEXT DEFAULT 'standard',
                raw_text_hash TEXT,
                metadata TEXT,
                sync_version INTEGER DEFAULT 1,
                deleted_at TEXT,
                created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS research_ingestion_segments (
                id TEXT PRIMARY KEY,
                source_id TEXT NOT NULL,
                notebook_id TEXT NOT NULL,
                segment_index INTEGER NOT NULL,
                segment_type TEXT NOT NULL,
                content TEXT NOT NULL,
                page_number INTEGER,
                char_offset INTEGER,
                metadata TEXT,
                discovery_source TEXT,
                discovery_id TEXT,
                discovery_checksum TEXT,
                sync_version INTEGER DEFAULT 1,
                created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                FOREIGN KEY (source_id) REFERENCES research_ingestion_sources(id) ON DELETE CASCADE,
                FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
            )`,
            `CREATE TABLE IF NOT EXISTS saved_searches (
                id TEXT PRIMARY KEY,
                user_id TEXT,
                name TEXT,
                description TEXT,
                source TEXT,
                query TEXT,
                filters TEXT,
                result_count INTEGER,
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
            )`,
            `CREATE TABLE IF NOT EXISTS user (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                emailVerified BOOLEAN NOT NULL,
                image TEXT,
                createdAt DATETIME NOT NULL,
                updatedAt DATETIME NOT NULL,
                role TEXT,
                banned BOOLEAN,
                banReason TEXT,
                banExpires DATETIME
            )`,
            `CREATE TABLE IF NOT EXISTS session (
                id TEXT PRIMARY KEY,
                expiresAt DATETIME NOT NULL,
                token TEXT NOT NULL UNIQUE,
                createdAt DATETIME NOT NULL,
                updatedAt DATETIME NOT NULL,
                ipAddress TEXT,
                userAgent TEXT,
                userId TEXT NOT NULL REFERENCES user(id)
            )`,
            `CREATE TABLE IF NOT EXISTS account (
                id TEXT PRIMARY KEY,
                accountId TEXT NOT NULL,
                providerId TEXT NOT NULL,
                userId TEXT NOT NULL REFERENCES user(id),
                accessToken TEXT,
                refreshToken TEXT,
                idToken TEXT,
                accessTokenExpiresAt DATETIME,
                refreshTokenExpiresAt DATETIME,
                scope TEXT,
                password TEXT,
                createdAt DATETIME NOT NULL,
                updatedAt DATETIME NOT NULL
            )`,
            `CREATE TABLE IF NOT EXISTS verification (
                id TEXT PRIMARY KEY,
                identifier TEXT NOT NULL,
                value TEXT NOT NULL,
                expiresAt DATETIME NOT NULL,
                createdAt DATETIME,
                updatedAt DATETIME
            )`,
            `CREATE TABLE IF NOT EXISTS access_requests (
                id TEXT PRIMARY KEY,
                asset_id TEXT NOT NULL,
                asset_name TEXT NOT NULL,
                requester TEXT NOT NULL,
                status TEXT NOT NULL,
                justification TEXT,
                reasoning TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                issue_id TEXT,
                risk_score INTEGER,
                approved_duration TEXT
            )`
        ];

        console.log(`[DB] Executing batch creation of ${tables.length} tables...`);
        await db.batch(tables.map(sql => ({ sql })));
        
        console.log(`[DB] Batch creation complete in ${Date.now() - start}ms`);

        // 2. Migration from singular to plural tables (if needed)
        try {
            const countRes = await db.query("SELECT COUNT(*) as count FROM research_notebooks");
            const count = (countRes[0] as any)?.count || 0;

            if (count === 0) {
                // Check if legacy table exists
                const legacyTables = await db.query("SELECT name FROM sqlite_master WHERE type='table' AND name='research_notebook'");
                if (legacyTables.length > 0) {
                    console.log("[DB] Migrating data from research_notebook to research_notebooks...");
                    await db.execute(`
                        INSERT INTO research_notebooks (id, name, description, created_at, updated_at, native_metadata)
                        SELECT id, name, description, 
                               COALESCE(createdAt, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')), 
                               COALESCE(updatedAt, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                               nativeMetadata
                        FROM research_notebook
                    `);
                    console.log("[DB] Migration complete.");
                }
            }
        } catch (migrationError) {
            console.warn("[DB] Migration check failed (continuing anyway):", migrationError);
        }

        isInitialized = true;
        console.log(`[DB] Full initialization complete in ${Date.now() - start}ms`);
    } catch (e) {
        console.error("[DB] Critical failure in schema initialization:", e);
        // Do NOT set isInitialized to true, so we retry on next request
        throw e;
    }
}
