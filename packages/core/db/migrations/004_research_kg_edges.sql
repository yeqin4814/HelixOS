-- Migration 004: Research Knowledge Graph Edges
-- Stores semantic relationships discovered by the KG Extractor agent.
-- These are distinct from structural graph_edges (CONTAINS, REFERENCES).
-- Semantic edges track roles like 'support', 'contradiction', 'extension', etc.

CREATE TABLE IF NOT EXISTS research_kg_edges (
    id TEXT PRIMARY KEY,
    notebook_id TEXT NOT NULL,
    from_id TEXT NOT NULL,
    to_id TEXT NOT NULL,
    role TEXT NOT NULL,
    context_snippet TEXT,
    confidence REAL DEFAULT 0.5,
    created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_kg_edges_notebook ON research_kg_edges(notebook_id);
CREATE INDEX IF NOT EXISTS idx_kg_edges_from ON research_kg_edges(from_id);
CREATE INDEX IF NOT EXISTS idx_kg_edges_to ON research_kg_edges(to_id);
