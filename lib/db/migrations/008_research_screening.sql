CREATE TABLE IF NOT EXISTS research_screening_decisions (
    id TEXT PRIMARY KEY,
    notebook_id TEXT NOT NULL,
    source_id TEXT NOT NULL,
    source_type TEXT NOT NULL,
    decision TEXT NOT NULL,
    relevance_score REAL NOT NULL,
    supporting_quote TEXT,
    explanation TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    UNIQUE(notebook_id, source_id),
    FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS research_screening_methods (
    notebook_id TEXT PRIMARY KEY,
    query TEXT NOT NULL DEFAULT 'Research notebook screening',
    generated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    included_count INTEGER NOT NULL DEFAULT 0,
    excluded_count INTEGER NOT NULL DEFAULT 0,
    needs_review_count INTEGER NOT NULL DEFAULT 0,
    included_source_ids TEXT NOT NULL DEFAULT '[]',
    narrative_summary TEXT NOT NULL DEFAULT '',
    last_rerun_at TEXT,
    last_rerun_source_ids TEXT NOT NULL DEFAULT '[]',
    FOREIGN KEY (notebook_id) REFERENCES research_notebooks(id) ON DELETE CASCADE
);
