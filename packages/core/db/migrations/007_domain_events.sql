-- Domain Events: cross-domain event log and query service
CREATE TABLE IF NOT EXISTS domain_events (
    id TEXT PRIMARY KEY,
    domain TEXT NOT NULL,
    type TEXT NOT NULL,
    payload TEXT NOT NULL DEFAULT '{}',
    correlation_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    metadata TEXT DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_domain_events_domain ON domain_events(domain);
CREATE INDEX IF NOT EXISTS idx_domain_events_type ON domain_events(type);
CREATE INDEX IF NOT EXISTS idx_domain_events_domain_type ON domain_events(domain, type);
CREATE INDEX IF NOT EXISTS idx_domain_events_correlation_id ON domain_events(correlation_id);
CREATE INDEX IF NOT EXISTS idx_domain_events_created_at ON domain_events(created_at);
