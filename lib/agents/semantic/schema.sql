/**
 * Enterprise Agentic Semantic Layer (EASL) — Database Schema (LibSQL/Turso)
 * 
 * Defines the tables for context engineering, distributed memory,
 * and unified retrieval patterns.
 */

-- 1. Context Engineering Tier
CREATE TABLE IF NOT EXISTS context_nodes (
    id TEXT PRIMARY KEY,
    type TEXT CHECK(type IN ('Collection', 'Team', 'Theme')),
    name TEXT NOT NULL,
    description TEXT,
    status TEXT CHECK(status IN ('Certified', 'Blessed', 'Experimental', 'Deprecated')),
    metadata TEXT, -- JSON blob
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS workspace_guides (
    id TEXT PRIMARY KEY,
    topic TEXT NOT NULL,
    content TEXT NOT NULL, -- Markdown/Natural Language
    author TEXT,
    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS semantic_models (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    definition TEXT NOT NULL, -- SQL or JSON logic
    ontology_standard TEXT CHECK(ontology_standard IN ('HDO', 'SNOMED', 'ICD10', 'CDISC', 'MeSH', 'IMO', 'CUSTOM')),
    ontology_path TEXT, -- JSON array of CURIEs/tags
    hdo_curie TEXT, -- Explicit link to Human Disease Ontology
    status TEXT CHECK(status IN ('Certified', 'Blessed', 'Experimental', 'Draft', 'Deprecated', 'Verified', 'Under Review')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Agentic Memory Infrastructure
CREATE TABLE IF NOT EXISTS memory_fragments (
    id TEXT PRIMARY KEY,
    tier TEXT CHECK(tier IN ('ShortTerm', 'Episodic', 'LongTerm', 'Shared')),
    session_id TEXT,
    agent_id TEXT NOT NULL,
    content TEXT NOT NULL,
    embedding BLOB, -- Vector representation (LibSQL vector support if enabled)
    score REAL DEFAULT 1.0, -- Relevance/decay
    fact_check_status TEXT CHECK(fact_check_status IN ('Verified', 'Unverified', 'Hallucination')),
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS agent_commitments (
    id TEXT PRIMARY KEY,
    source_agent_id TEXT NOT NULL,
    target_agent_id TEXT NOT NULL,
    commitment TEXT NOT NULL,
    status TEXT CHECK(status IN ('Pending', 'Fulfilled', 'Failed')),
    due_date DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Operational Guardrails & Audit
CREATE TABLE IF NOT EXISTS easl_audit_logs (
    id TEXT PRIMARY KEY,
    requestor_id TEXT NOT NULL, -- Agent or User
    action TEXT NOT NULL,
    decisions TEXT, -- JSON array
    timing INTEGER, -- ms
    audit_trail_hash TEXT, -- Immutable log hash
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- 4. Metadata Blueprint (Agentic Data Objects)
CREATE TABLE IF NOT EXISTS entity_definitions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    api_name TEXT NOT NULL UNIQUE,
    description TEXT,
    source_table TEXT NOT NULL,
    primary_key TEXT NOT NULL,
    status TEXT CHECK(status IN ('Certified', 'Blessed', 'Experimental', 'Deprecated')),
    metadata TEXT, -- JSON
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS field_definitions (
    id TEXT PRIMARY KEY,
    entity_id TEXT NOT NULL REFERENCES entity_definitions(id),
    name TEXT NOT NULL,
    api_name TEXT NOT NULL,
    data_type TEXT NOT NULL CHECK(data_type IN ('STRING', 'NUMBER', 'DATE', 'BOOLEAN', 'JSON', 'CURRENCY')),
    is_pii BOOLEAN DEFAULT 0,
    semantic_tag TEXT,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(entity_id, api_name)
);

CREATE TABLE IF NOT EXISTS entity_relationships (
    id TEXT PRIMARY KEY,
    source_entity_id TEXT NOT NULL REFERENCES entity_definitions(id),
    target_entity_id TEXT NOT NULL REFERENCES entity_definitions(id),
    type TEXT CHECK(type IN ('ONE_TO_MANY', 'MANY_TO_ONE', 'MANY_TO_MANY')),
    join_key TEXT NOT NULL, -- e.g., "trial_id"
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
