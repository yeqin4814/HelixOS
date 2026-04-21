# Domain Database Migration Plan

## Overview

The Helix OS platform has 30+ route domains under `app/` but only ~6 migrations exist (covering research-notebook, ETL, wiki, KG edges, ingestion, discovery). This document tracks which domains need database tables and their migration priority.

## Existing Tables (via migrations)

| Migration | Tables |
|-----------|--------|
| 001 | research_notebooks, research_findings, research_notes |
| 002 | omop_id_mapping, etl_jobs, etl_job_logs |
| 003 | wiki_sections |
| 004 | research_kg_edges |
| 005 | research_ingestion_sources, research_ingestion_segments |
| 006 | (columns added to research_ingestion_segments) |

## Domains Needing Tables — Priority Order

### P0 — Core operational domains (data loss risk today)
| Domain | Proposed Table(s) | Rationale |
|--------|--------------------|-----------|
| contracts | contracts, contract_versions | Active user data, currently in-memory |
| policies | policies, policy_rules | Governance enforcement depends on persistence |
| governance | governance_decisions, governance_audit_log | Audit trail is compliance-critical |
| evidence-center | evidence_items, evidence_links | Clinical evidence must be durable |

### P1 — High-value domains
| Domain | Proposed Table(s) | Rationale |
|--------|--------------------|-----------|
| quality | quality_checks, quality_results | Quality metrics need historical tracking |
| triage-hub | triage_cases, triage_decisions | Case management requires persistence |
| ai-model-registry | ai_models, model_versions | Model inventory is operational |
| lineage | lineage_nodes, lineage_edges | Data lineage is a graph that must persist |

### P2 — Supporting domains
| Domain | Proposed Table(s) | Rationale |
|--------|--------------------|-----------|
| observability | observability_events | Logs/metrics retention |
| ai-observability | ai_observation_logs | LLM call tracking |
| access_request | access_requests | Approval workflows |
| insights | insight_snapshots | Generated insights caching |
| command-center | command_history | Operational command log |

### P3 — Low priority / UI-only
| Domain | Notes |
|--------|-------|
| canvas, home, landing, cdo | Primarily UI shells, no domain data |
| management, marketplace, agentic-marketplace | Config-driven, may not need own tables |
| api, ai, jarvis, future | API routes / experimental |

## Tooling

Use `DomainSchemaRegistry` from `lib/db/domain-schema.ts` and `generateMigrationSQL` from `lib/db/schema-validator.ts` to define schemas and generate migration SQL. Do NOT hand-write migration files — use the tooling.

```typescript
import { DomainSchemaRegistry } from '@/lib/db/domain-schema'
import { generateMigrationSQL, validateSchema } from '@/lib/db/schema-validator'

const registry = new DomainSchemaRegistry()
registry.register({
    domain: 'contracts',
    tableName: 'contracts',
    columns: [
        { name: 'id', type: 'text', primaryKey: true },
        { name: 'title', type: 'text', notNull: true },
        { name: 'status', type: 'text', defaultValue: "'draft'" },
        { name: 'created_at', type: 'text', notNull: true },
        { name: 'updated_at', type: 'text', notNull: true },
    ],
    indexes: [{ name: 'idx_contracts_status', columns: ['status'] }],
})

const schema = registry.getDomainSchema('contracts')!
const result = validateSchema(schema)
if (result.valid) {
    const sql = generateMigrationSQL(schema)
    // Write sql to lib/db/migrations/007_contracts.sql
}
```
