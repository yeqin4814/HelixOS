-- Description: Create persistent infrastructure for ETL Scaling
-- Target: omop_id_mapping

CREATE TABLE IF NOT EXISTS omop_id_mapping (
    source_type TEXT NOT NULL,           -- e.g. 'person', 'condition', 'observation'
    source_key TEXT NOT NULL,            -- The natural key/ID from source
    omop_id INTEGER NOT NULL,            -- The stable OMOP integer ID
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (source_type, source_key)
);

CREATE INDEX IF NOT EXISTS idx_omop_id_mapping_lookup ON omop_id_mapping(source_type, source_key);
CREATE INDEX IF NOT EXISTS idx_omop_id_mapping_reverse ON omop_id_mapping(omop_id);

-- Track Conversion Jobs
CREATE TABLE IF NOT EXISTS etl_conversion_jobs (
    id TEXT PRIMARY KEY,
    manifest_id TEXT NOT NULL,
    status TEXT NOT NULL,
    progress INTEGER DEFAULT 0,
    total_rows INTEGER DEFAULT 0,
    processed_rows INTEGER DEFAULT 0,
    start_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    end_time DATETIME,
    error_message TEXT,
    metadata JSON
);

-- Track Chunk Progress
CREATE TABLE IF NOT EXISTS etl_job_chunks (
    id TEXT PRIMARY KEY,
    job_id TEXT NOT NULL,
    status TEXT NOT NULL,
    range_start INTEGER,
    range_end INTEGER,
    metrics JSON,
    FOREIGN KEY (job_id) REFERENCES etl_conversion_jobs(id)
);
