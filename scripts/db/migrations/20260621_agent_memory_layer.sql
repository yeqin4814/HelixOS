-- Agent Memory Layer Migration
-- Creates PostgreSQL tables for episodic memory persistence, audit logging,
-- and multi-tenant isolation via (tenant_id, agent_id) composite keys.
-- Target: PostgreSQL 15+ with pgvector extension on port 5436 (Blackwell)

-- Create memory_events table for episodic persistence
CREATE TABLE IF NOT EXISTS memory_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  agent TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('decision', 'finding', 'action', 'context', 'synthesis')),
  payload JSONB NOT NULL,
  embedding vector(1536),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Composite index for tenant + agent + temporal queries
CREATE INDEX IF NOT EXISTS idx_memory_events_tenant_created_at
ON memory_events (tenant_id, agent, created_at DESC);

-- Full-text search index for payload content discovery
CREATE INDEX IF NOT EXISTS idx_memory_events_payload_gin
ON memory_events USING GIN (payload);

-- Vector search index (IVFFlat, cosine_ops) for semantic retrieval
-- Note: Requires pgvector extension with CREATE EXTENSION pgvector
CREATE INDEX IF NOT EXISTS idx_memory_events_embedding_ivfflat
ON memory_events USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- Audit logging table for memory gateway operations
CREATE TABLE IF NOT EXISTS memory_gateway_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id TEXT NOT NULL,
  gateway_call TEXT NOT NULL,
  input_summary JSONB,
  output_summary JSONB,
  latency_ms INTEGER,
  store_routed_to TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for audit trail queries
CREATE INDEX IF NOT EXISTS idx_memory_gateway_audit_tenant_created_at
ON memory_gateway_audit (tenant_id, created_at DESC);

-- Comment for documentation
COMMENT ON TABLE memory_events IS 'Episodic memory store for agent decisions, findings, actions, and context. Multi-tenant keyed by (tenant_id, agent).';
COMMENT ON TABLE memory_gateway_audit IS 'Audit log for memory gateway operations (upsert, search, traverse, recordDecision). Tracks latency and store routing for observability.';
