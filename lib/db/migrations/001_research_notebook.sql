-- Migration: 001_research_notebook.sql
-- Description: Create tables for native research collections and findings

CREATE TABLE IF NOT EXISTS research_collections (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at DATETIME DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    native_metadata TEXT -- JSON string for synthesis_goal, picon_config, etc.
);

CREATE TABLE IF NOT EXISTS research_findings (
    id TEXT PRIMARY KEY,
    collection_id TEXT NOT NULL,
    title TEXT NOT NULL,
    type TEXT,
    source TEXT,
    year INTEGER,
    findings TEXT,
    entities TEXT, -- JSON string array
    url TEXT,
    created_at DATETIME DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    FOREIGN KEY (collection_id) REFERENCES research_collections(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS research_notes (
    id TEXT PRIMARY KEY,
    collection_id TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    source_type TEXT NOT NULL,
    source_label TEXT,
    source_url TEXT,
    file_name TEXT,
    mime_type TEXT,
    native_metadata TEXT,
    created_at DATETIME DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at DATETIME DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    FOREIGN KEY (collection_id) REFERENCES research_collections(id) ON DELETE CASCADE
);

-- Indexing for performance
CREATE INDEX IF NOT EXISTS idx_findings_collection ON research_findings(collection_id);
CREATE INDEX IF NOT EXISTS idx_notes_collection ON research_notes(collection_id);
