import { IDatabase } from "./types";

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

    // 2. Defensive column additions (for existing tables)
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
            await db.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
        } catch (e) {
            // Likely already exists, ignore
        }
    }
}
