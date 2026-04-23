-- Migration: 002_foundry_vault.sql
-- Description: Add vault_type discriminator to research_findings

ALTER TABLE research_findings ADD COLUMN vault_type TEXT DEFAULT 'personal';

-- Index for vault-specific lookups
CREATE INDEX IF NOT EXISTS idx_findings_vault ON research_findings(vault_type);
