-- Migration: Create saved_searches table for research notebook
-- Version: 007
-- Description: Table to store saved search configurations for pubmed, clinical-trials, and cochrane

CREATE TABLE IF NOT EXISTS saved_searches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  source TEXT NOT NULL CHECK(source IN ('pubmed', 'clinical-trials', 'cochrane')),
  filters TEXT NOT NULL,
  resultCount INTEGER,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_saved_searches_source ON saved_searches(source);
CREATE INDEX IF NOT EXISTS idx_saved_searches_updatedAt ON saved_searches(updatedAt DESC);
