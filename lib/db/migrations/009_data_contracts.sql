-- Milestone 6 (Data Contract-Driven Architecture) — Phase 19.
-- Formalizes the schema that the contracts services create on-demand
-- (lib/services/contracts/need-contract-store.ts,
--  lib/services/contracts/agent-action-record-store.ts) so the schema is
-- versioned alongside migrations 001-008. DDL matches the runtime
-- ensureTable() definitions verbatim.

CREATE TABLE IF NOT EXISTS need_contracts (
    id TEXT PRIMARY KEY,
    version TEXT NOT NULL,
    status TEXT NOT NULL,
    decision_intent TEXT NOT NULL,
    stakeholder TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_need_contracts_status ON need_contracts(status);
CREATE INDEX IF NOT EXISTS idx_need_contracts_updated_at ON need_contracts(updated_at);
CREATE INDEX IF NOT EXISTS idx_need_contracts_stakeholder ON need_contracts(stakeholder);

-- Append-only audit foundation for the M6 bounded-agentic layer. Rows are
-- immutable once written; the service layer issues only INSERT ... ON CONFLICT
-- DO NOTHING (never UPDATE/DELETE).
CREATE TABLE IF NOT EXISTS agent_action_records (
    id TEXT PRIMARY KEY,
    action_name TEXT NOT NULL,
    actor TEXT NOT NULL,
    result TEXT NOT NULL,
    confidence REAL NOT NULL,
    payload_json TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_agent_action_records_action_name ON agent_action_records(action_name);
CREATE INDEX IF NOT EXISTS idx_agent_action_records_created_at ON agent_action_records(created_at);

-- Singleton governance config: the active approval policy envelope used by the
-- NeedContract policy precheck. Exactly one active row (id = 'active'); replaced
-- via upsert rather than appended. Matches the runtime ensureTable definition in
-- lib/services/contracts/approval-policy-profile-store.ts.
CREATE TABLE IF NOT EXISTS approval_policy_profiles (
    id TEXT PRIMARY KEY,
    version TEXT NOT NULL,
    profile_json TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
