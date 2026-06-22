# Helix OS — Agent Memory Layer (Unified Brain Deprecation + Enterprise Redesign)

Status: Approved for implementation
Owner: Platform Agents + Data Platform
Updated: 2026-06-21
Migration mode: dual-write
Canary agents: Evidence, Safety

## 1) Executive Summary

Helix should deprecate the current Unified Brain endpoint usage and replace it with a first-class enterprise memory layer composed of:

- Vector retrieval: Qdrant
- Relationship memory: Neo4j
- Episodic and audit memory: PostgreSQL + pgvector
- Session checkpoint memory: Turso/LibSQL (short-term state)

The current production fallback (`UNIFIED_BRAIN_URL` unset) resolves to `http://localhost:3001/mcp`, which is not guaranteed to be a Helix memory service and is operationally fragile. The redesign introduces explicit store contracts, typed adapters, migration phases, and production verification gates.

## 2) Why Deprecate Unified Brain

### Current issues

1. Endpoint ambiguity: `UNIFIED_BRAIN_URL` fallback points at a local host port that may be occupied by unrelated processes.
2. Contract ambiguity: MCP tool names are not strongly versioned against Helix agent expectations.
3. Runtime coupling: one opaque bridge currently handles semantic, graph, and retrieval behavior without domain-level observability.
4. Limited governance: policy, tenant scoping, and audit semantics are mixed into retrieval rather than encoded as explicit memory-layer contracts.

### Deprecation decision

Deprecate direct app dependence on `packages/core/agents/src/tools/unified-brain.ts` as the primary long-term memory interface. Keep a compatibility adapter during migration only.

## 3) Target Architecture

```
┌──────────────────────────────────────────────────────────┐
│                       Helix Agents                       │
│ Policy | Evidence | Safety | Quality | Access | KPI      │
│ Brokerage | Insights | Semantic                          │
└───────────────┬──────────────────────────────────────────┘
                │ typed memory API (memory-gateway)
                ▼
┌──────────────────────────────────────────────────────────┐
│                   Memory Gateway Layer                   │
│ - Retrieval orchestration (hybrid dense+sparse+graph)   │
│ - Tenant/policy filters                                  │
│ - Write routing + idempotency                            │
│ - Tracing + audit events                                 │
└───────┬──────────────────┬──────────────────┬────────────┘
        │                  │                  │
        ▼                  ▼                  ▼
   Qdrant (semantic)   Neo4j (relations)   Postgres+pgvector
        │                                      (episodic+audit)
        └──────────────┬───────────────────────────────┘
                       ▼
               Turso/LibSQL checkpoints
```

## 4) Memory Domain Model

All stores share canonical IDs and tenancy boundaries.

- `tenant_id` (required)
- `memory_id` (ULID/UUIDv7)
- `entity_type` (drug, adr, evidence, finding, protocol, cohort)
- `source` (agent, import, human)
- `classification` (public, internal, phi_restricted)
- `provenance` (document refs, extraction pipeline, confidence)

### Canonical record envelope

```json
{
  "memory_id": "01J...",
  "tenant_id": "tenant_acme",
  "entity_type": "finding",
  "content": "Signal suggests elevated ADR risk for drug XYZ in subgroup A",
  "metadata": {
    "drug_id": "XYZ",
    "study_id": "NCT...",
    "confidence": 0.81,
    "classification": "internal"
  },
  "provenance": {
    "created_by": "safety-agent",
    "source_docs": ["doc_123", "doc_987"],
    "created_at": "2026-06-21T00:00:00Z"
  }
}
```

## 5) Storage Responsibilities

## 5.1 Qdrant (semantic retrieval)

Role:
- High-recall semantic retrieval for unstructured evidence.

Collections:
- `evidence_chunks`
- `regulatory_chunks`
- `safety_signals`
- `protocol_sections`

Config baseline:
- HNSW `m=16`, `ef_construct=256`, query `ef=128`
- Named vectors: `dense`, `sparse`
- Mandatory payload filters: `tenant_id`, `classification`, domain IDs (`drug_id`, `study_id`)

## 5.2 Neo4j (relationship and path memory)

Role:
- Causality, lineage, evidence chains, and policy relationships.

Core edges:

```cypher
(:Evidence)-[:SUPPORTS]->(:Finding)
(:Finding)-[:EVIDENCE_OF]->(:ADR)
(:Drug)-[:ASSOCIATED_WITH]->(:ADR)
(:Policy)-[:GOVERNS]->(:Finding)
(:AgentRun)-[:PRODUCED]->(:Finding)
```

## 5.3 PostgreSQL + pgvector (episodic memory)

Role:
- Durable agent decisions, summaries, run state, and compliant audit logs.

Core tables:
- `agent_sessions`
- `agent_decisions`
- `memory_events`
- `audit_log`

## 5.4 Turso/LibSQL (short-term checkpoints)

Role:
- Thread/checkpoint state for LangGraph and quick recovery.

## 6) Memory Gateway API Contract

Introduce a Helix-native memory gateway contract. Agents should call this instead of store-specific SDKs.

```ts
interface MemoryGateway {
  upsertMemoryNode(input: UpsertMemoryInput): Promise<UpsertMemoryResult>;
  searchMemory(input: SearchMemoryInput): Promise<SearchMemoryResult>;
  traverseMemory(input: TraverseMemoryInput): Promise<TraverseMemoryResult>;
  recordDecision(input: RecordDecisionInput): Promise<void>;
  getStats(input: GetStatsInput): Promise<MemoryStats>;
}
```

Rules:
- Every request requires `tenant_id`.
- Writes are idempotent (`idempotency_key`).
- Search APIs enforce policy filters before store query execution.

## 7) Unified Brain Deprecation Plan

## Phase 0 — Stabilize and isolate (1 sprint)

- Keep existing `unified-brain.ts` but wrap it behind a compatibility adapter.
- Add startup guard: fail fast if endpoint is unreachable or contract mismatch.
- Add runtime metric tags for every call path using Unified Brain.

Exit criteria:
- 100% of calls observable by agent, method, and status.

## Phase 1 — Dual-write episodic memory (1 sprint)

- Introduce Postgres `memory_events` + `agent_decisions` as source of truth for writes.
- Keep Unified Brain read path temporarily.
- Add replay script from legacy records into new schema.

Exit criteria:
- No data loss in mirrored writes for 7 days.

## Phase 2 — Cut reads to gateway (1-2 sprints)

- Route retrieval calls to gateway:
  - Qdrant semantic retrieval
  - Neo4j relationship hops
  - Postgres episodic rerank context
- Unified Brain path becomes fallback-only behind feature flag.

Exit criteria:
- P95 retrieval latency and relevance pass acceptance gates.

## Phase 3 — Remove Unified Brain dependency (1 sprint)

- Remove direct imports and runtime dependency from agent flows.
- Keep optional shim for emergency rollback only.
- Mark `unified-brain.ts` deprecated and then remove in next milestone.

Exit criteria:
- No production calls to Unified Brain for 14 days.

## 8) Retrieval and Reasoning Flow (Target)

```
Agent query
  -> memory-gateway.searchMemory()
  -> Qdrant top-k semantic hits (tenant/policy scoped)
  -> Neo4j traversal for evidence relationships
  -> Postgres episodic context join (recent decisions, confidence)
  -> hybrid rerank
  -> synthesized context returned to agent
  -> recordDecision() persisted to Postgres + audit
```

## 9) Security and Compliance Controls

- Mandatory tenant isolation (`tenant_id`) across all stores.
- Policy-first filtering before retrieval dispatch.
- PHI-safe classification labels in every record.
- Immutable audit log in Postgres for all reads/writes with actor and purpose.
- Encryption at rest + encrypted backups.
- Secret rotation and per-service API key isolation.

## 10) Observability and SLOs

Required telemetry:
- `memory_gateway_request_total{method,agent,status}`
- `memory_gateway_latency_ms{method,p50,p95,p99}`
- `memory_store_errors_total{store,operation,error_type}`
- `memory_retrieval_relevance_score` (offline/online eval)

Initial SLOs:
- Availability: 99.9% memory gateway success
- Search latency: P95 < 350ms for semantic-only, P95 < 700ms for hybrid retrieval
- Audit integrity: 100% write operations generate audit records

## 11) Deployment Topology (Blackwell)

- Qdrant: local service/container on `:6333`
- Neo4j: local service/container on `:7687`
- Postgres: local service/container on `:5432`
- Memory gateway: internal service endpoint (no public ingress by default)

Do not rely on implicit localhost defaults for production critical memory endpoints. All endpoints must be explicit in environment configuration and validated at startup.

## 12) Acceptance Criteria

1. Functional
- Agents can upsert, search, traverse, and record decisions via gateway contract.

2. Reliability
- Gateway survives single-store transient failures with graceful degradation.

3. Compliance
- All memory operations are tenant-scoped and audited.

4. Migration
- Unified Brain paths are feature-flagged off in production with no regression in core agent workflows.

## 13) Open Questions

1. Embedding model standardization across domains (`nomic-embed-text` vs OpenAI/Google).
2. Cross-tenant federation policy for global signal learning.
3. Online reranking model ownership (gateway-owned vs agent-owned).
4. Retention and deletion SLAs per memory class.

## 14) Immediate Next Steps

1. Create `memory-gateway` spec and TypeScript interface package under `packages/core`.
2. Add explicit `UNIFIED_BRAIN_URL`/gateway env validation at app startup.
3. Create migration DDL for Postgres episodic tables and audit events.
4. Implement adapter layer to replace direct Unified Brain calls in agent code paths.
5. Define phased rollout with canary agents (Evidence + Safety first).
