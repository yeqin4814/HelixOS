import { IDatabase } from "./types";
import { v4 as uuidv4 } from "uuid";


/**
 * Ensures all Research Notebook tables exist and are up to date.
 * Designed to be safe to run on every request (defensive DDL).
 */
export async function ensureResearchSchema(db: IDatabase) {
    // 1. Core Research Tables
    await db.execute(`
        CREATE TABLE IF NOT EXISTS research_notebooks (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
            updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
            native_metadata TEXT,
            intent_manifest TEXT
        )
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS research_findings (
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
        )
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS research_notes (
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
        )
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS research_wiki_sections (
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
        )
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS research_kg_edges (
            id TEXT PRIMARY KEY,
            notebook_id TEXT NOT NULL,
            from_id TEXT NOT NULL,
            to_id TEXT NOT NULL,
            role TEXT NOT NULL,
            confidence REAL DEFAULT 1.0,
            created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
            FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
        )
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS research_ingestion_sources (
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
        )
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS research_ingestion_segments (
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
        )
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS saved_searches (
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
        )
    `);


    // 2. Authentication Tables (Better Auth)
    // Using Better Auth's default camelCase columns for compatibility
    await db.execute(`
        CREATE TABLE IF NOT EXISTS user (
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
        )
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS session (
            id TEXT PRIMARY KEY,
            expiresAt DATETIME NOT NULL,
            token TEXT NOT NULL UNIQUE,
            createdAt DATETIME NOT NULL,
            updatedAt DATETIME NOT NULL,
            ipAddress TEXT,
            userAgent TEXT,
            userId TEXT NOT NULL REFERENCES user(id)
        )
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS account (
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
        )
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS verification (
            id TEXT PRIMARY KEY,
            identifier TEXT NOT NULL,
            value TEXT NOT NULL,
            expiresAt DATETIME NOT NULL,
            createdAt DATETIME,
            updatedAt DATETIME
        )
    `);

    // 3. Marketplace Tables
    await db.execute(`
        CREATE TABLE IF NOT EXISTS access_requests (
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
        )
    `);

    // 4. Defensive column additions (for existing tables)
    // We use try/catch for each column to handle cases where they already exist
    const columnsToEnsure = [
        { table: 'research_findings', column: 'vault_type', type: 'TEXT DEFAULT "personal"' },
        { table: 'research_wiki_sections', column: 'synthesis_type', type: 'TEXT DEFAULT "SUMMARY"' },
        { table: 'research_wiki_sections', column: 'confidence_score', type: 'REAL DEFAULT 1.0' },
        { table: 'research_wiki_sections', column: 'uncertainty_notes', type: 'TEXT' },
        { table: 'research_wiki_sections', column: 'reasoning', type: 'TEXT' },
        { table: 'research_ingestion_segments', column: 'discovery_source', type: 'TEXT' },
        { table: 'research_ingestion_segments', column: 'discovery_id', type: 'TEXT' },
        { table: 'research_ingestion_segments', column: 'discovery_checksum', type: 'TEXT' },
        { table: 'research_notebooks', column: 'intent_manifest', type: 'TEXT' },
        { table: 'research_notebooks', column: 'native_metadata', type: 'TEXT' }
    ];

    for (const { table, column, type } of columnsToEnsure) {
        try {
            // Check if column exists first to avoid unnecessary error noise
            const info = await db.query(`PRAGMA table_info(${table})`);
            const exists = info.some((c: any) => c.name === column);
            if (!exists) {
                console.log(`[DB] Adding missing column ${column} to ${table}...`);
                await db.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
            }
        } catch (e) {
            // Likely already exists or table doesn't exist, ignore
        }
    }

    // 5. Migration from singular to plural tables (if needed)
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
    } catch (e) {
        // Migration failed or tables don't exist, ignore
        console.warn("[DB] Migration check skipped:", e);
    }
}

