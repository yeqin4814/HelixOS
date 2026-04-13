-- Migration 006: Add discovery source metadata columns
-- Adds support for tracking discovery results (PubMed, Clinical Trials, Cochrane)
-- in research_ingestion_segments table for notebook persistence

ALTER TABLE research_ingestion_segments ADD COLUMN discovery_source TEXT;
-- 'pubmed' | 'clinical-trials' | 'cochrane' | NULL if from uploaded document

ALTER TABLE research_ingestion_segments ADD COLUMN discovery_id TEXT;
-- Original ID from discovery source (pmid, nct_id, coch_id, etc.)

ALTER TABLE research_ingestion_segments ADD COLUMN discovery_checksum TEXT;
-- SHA256 hash of title for deduplication

ALTER TABLE research_ingestion_segments ADD COLUMN updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
-- Track updates to segment metadata

-- Create indices for deduplication queries
CREATE INDEX IF NOT EXISTS idx_segments_discovery_source ON research_ingestion_segments(discovery_source);
CREATE INDEX IF NOT EXISTS idx_segments_discovery_id ON research_ingestion_segments(discovery_id);
CREATE INDEX IF NOT EXISTS idx_segments_dedup ON research_ingestion_segments(notebook_id, discovery_checksum);
CREATE INDEX IF NOT EXISTS idx_segments_updated ON research_ingestion_segments(updated_at);
