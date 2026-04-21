-- Migration 005: Ingestion Sources + Sync Readiness
-- Tracks ingested source documents with provenance metadata.
-- Includes sync_version and deleted_at for Turso/libSQL cloud sync.

CREATE TABLE IF NOT EXISTS research_ingestion_sources (
    id TEXT PRIMARY KEY,
    notebook_id TEXT NOT NULL,
    file_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    source_type TEXT NOT NULL,          -- 'pdf' | 'docx' | 'url' | 'text'
    page_count INTEGER,
    char_count INTEGER,
    extraction_method TEXT,             -- 'pdfjs' | 'pdf-parse' | 'mammoth' | 'scraper'
    extraction_quality TEXT DEFAULT 'standard', -- 'standard' | 'layout-aware' | 'llm-enhanced'
    raw_text_hash TEXT,                 -- SHA-256 of extracted text for dedup
    metadata TEXT,                      -- JSON: { doi, authors, journal, year, abstract }
    sync_version INTEGER DEFAULT 1,
    deleted_at TEXT,                    -- Soft-delete for sync tombstones
    created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
);

-- Extracted segments from source documents (semantic chunks)
CREATE TABLE IF NOT EXISTS research_ingestion_segments (
    id TEXT PRIMARY KEY,
    source_id TEXT NOT NULL,
    notebook_id TEXT NOT NULL,
    segment_index INTEGER NOT NULL,     -- Ordering within the document
    segment_type TEXT NOT NULL,         -- 'heading' | 'paragraph' | 'table' | 'figure_caption' | 'citation'
    content TEXT NOT NULL,
    page_number INTEGER,
    char_offset INTEGER,               -- Offset in the original extracted text
    metadata TEXT,                      -- JSON: { bbox, confidence, table_markdown }
    sync_version INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    FOREIGN KEY (source_id) REFERENCES research_ingestion_sources(id) ON DELETE CASCADE,
    FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_segments_source ON research_ingestion_segments(source_id);
CREATE INDEX IF NOT EXISTS idx_segments_notebook ON research_ingestion_segments(notebook_id);
CREATE INDEX IF NOT EXISTS idx_segments_type ON research_ingestion_segments(segment_type);

-- Add sync columns to existing tables for cloud readiness
-- These will be ignored if cols already exist (wrapped in try/catch in ensureTables)
