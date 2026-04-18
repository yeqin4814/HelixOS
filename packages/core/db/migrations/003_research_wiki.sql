-- Migration: 003_research_wiki.sql
-- Description: Add specialized wiki sections for autonomous research synthesis

CREATE TABLE IF NOT EXISTS research_wiki_sections (
    id TEXT PRIMARY KEY,
    notebook_id TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL, -- Markdown
    source_ids TEXT, -- JSON array string
    agent_id TEXT, -- e.g. 'Pathway_Architect', 'Trial_Forecaster'
    created_at DATETIME DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at DATETIME DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_wiki_notebook ON research_wiki_sections(notebook_id);
