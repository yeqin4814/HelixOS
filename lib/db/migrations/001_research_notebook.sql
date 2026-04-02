-- Migration: 001_research_notebook.sql
-- Description: Create tables for native research notebooks and findings

-- DROP old tables if they exist (from previous versions)
DROP TABLE IF EXISTS research_notes;
DROP TABLE IF EXISTS research_findings;
DROP TABLE IF EXISTS research_notebooks;
DROP TABLE IF EXISTS research_collections;

CREATE TABLE research_notebooks (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at DATETIME DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    native_metadata TEXT -- JSON string for synthesis_goal, picon_config, etc.
);

CREATE TABLE research_findings (
    id TEXT PRIMARY KEY,
    notebook_id TEXT NOT NULL,
    title TEXT NOT NULL,
    type TEXT,
    source TEXT,
    year INTEGER,
    findings TEXT,
    entities TEXT, -- JSON string array
    url TEXT,
    created_at DATETIME DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
);

CREATE TABLE research_notes (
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
    created_at DATETIME DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at DATETIME DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
    );

-- Indexing for performance
CREATE INDEX IF NOT EXISTS idx_findings_notebook ON research_findings(notebook_id);
CREATE INDEX IF NOT EXISTS idx_notes_notebook ON research_notes(notebook_id);
