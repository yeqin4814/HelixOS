# Phase 3: Native Persistence Upgrade (Territory Mobility) - Context

**Initiated:** 2026-05-08
**Status:** Ready for planning & execution
**Milestone:** 1 (Evidence Synthesis Hub)

## Problem Statement

Currently, research notebooks exist in-memory within the client state (useWorkbenchState). Findings, notes, and wiki sections are transient — lost on page refresh or when switching environments. This blocks:
1. **Data durability** — researchers lose work after browser close
2. **Territory mobility** — notebooks cannot migrate between environments (dev↔prod, local↔remote)
3. **Collaboration** — multiple users cannot access the same notebook
4. **Audit trail** — no persistent record of changes

## Phase Goal

Implement **native SQLite-based persistence** for research notebooks, enabling:
- Durable storage of findings, notes, and wiki sections
- Cross-environment territory migration (same data in dev/staging/prod)
- Schema versioning & automatic migrations
- Foundation for Phase 4 (Synthesis validation) and Phase 5 (multi-source orchestration)

## Scope

### In Scope
- SQLite schema for notebooks, findings, notes, wiki sections, graph edges
- Repository layer (`INotebookRepository` implementation using `better-sqlite3`)
- Schema versioning and migration system (version bump + auto-migration on startup)
- Server actions for notebook mutations (createNotebook, addFinding, updateWikiSection, etc.)
- Client-side read operations from server actions (async state sync)
- Tests: unit + integration (repository + schema migrations)

### Not In Scope
- UI redesign (reuse existing ResearchNotebookPage from Phase 1)
- Collaboration features (locking, conflict resolution)
- Cloud sync (Sync Engine for multi-environment sync is Phase 3.2+ future work)
- Auth/RBAC (existing auth from Phase 1 applies)
- Replication across databases (future)

## Key Decisions

### D-01: Repository Pattern
- Implement `INotebookRepository` using `better-sqlite3` (already in package.json)
- Single SQLite file per notebook (or shared DB with `notebookId` partitioning — decide in planning)
- Location: `lib/notebook/sqlite-notebook-repository.ts`

### D-02: Schema Versioning
- Use explicit **version table** with (version, appliedAt, description)
- Auto-migration on app startup: read version, apply pending migrations
- Pattern: `migrations/notebook/v1.ts`, `migrations/notebook/v2.ts`, etc.
- Reference: Phase 4 plans mention "schema versioning system" — implement here

### D-03: Server Actions Entry Point
- All mutations via Next.js server actions (native-notebook-actions.ts)
- Reads also via server actions (getNotebook, listNotebooks)
- Client state (`useWorkbenchState`) becomes a **cache layer** over server state
- Refetch pattern: mutation → revalidate cache via hook hook-level invalidation

### D-04: Initial Schema (v1)
Tables:
- `notebooks` (id, name, description, createdAt, updatedAt)
- `findings` (id, notebookId, type, title, authors, source, year, relevance, findings, entities, url, analytics, vault, createdAt)
- `native_notes` (id, notebookId, title, content, sourceType, sourceLabel, sourceUrl, fileName, mimeType, createdAt, updatedAt)
- `wiki_sections` (id, notebookId, title, content, sourceIds, sectionType, confidenceScore, agentId, verificationStatus, createdAt, updatedAt)
- `graph_edges` (id, notebookId, source, target, type, weight, metadata, createdAt)
- `schema_version` (version, appliedAt, description)

### D-05: Transactions
- Use SQLite transactions for multi-step operations (e.g., addFinding + createEdge)
- Rollback on error; throw descriptive errors to client

### D-06: Indexes
- Index `(notebookId, type)` on findings table for fast query by type
- Index `(notebookId)` on notes, wiki_sections, graph_edges
- Indexes added in migration v1, used in queries for <1ms lookups

### D-07: Error Handling
- Wrap SQL errors in domain exceptions (NotebookNotFound, InvalidFinding, etc.)
- Pass clean error messages to client via server actions

### D-08: Testing Strategy
- **Unit tests:** Repository methods (CRUD for each entity type)
- **Integration tests:** Full workflow (create notebook → add findings → query edges)
- **Migration tests:** Apply v1 → verify schema, query tables, verify indexes

## Implementation Slices

**Slice 1: Schema & Repository Core**
- DDL (create tables, indexes, version tracking)
- INotebookRepository methods (listNotebooks, getNotebook, createNotebook)
- Error handling
- Unit tests (repository CRUD)

**Slice 2: Findings & Notes Persistence**
- addFinding, removeFinding, promoteFinding
- addNote, getNoteById, removeNote, searchContent
- Integration tests

**Slice 3: Wiki Sections & Graph Persistence**
- updateWikiSection, deleteWikiSection
- createKnowledgeEdge (graph edges)
- Integration tests

**Slice 4: Client Integration & State Sync**
- Server actions: native-notebook-actions.ts
- useWorkbenchState refactor to sync with server
- E2E test: refresh page, data persists

## Canonical References

**Must Read Before Planning:**
- `lib/notebook/research-notebook-contracts.ts` — existing contracts
- `lib/domain/research/repository.ts` — INotebookRepository interface
- `lib/domain/research/entities.ts` — ResearchNotebook, FindingCard, WikiSection types
- `packages/core/domain/src/research/entities.ts` — Core domain types
- Phase 1 plan: Territory Hardening (establishes workbench architecture)
- Phase 4 CONTEXT.md: mentions "Phase 3 schema versioning" for wiki persistence

## Deferred Ideas

- **Crypto/encryption at rest** — future; SQLite can be encrypted but not in MVP
- **Distributed locking** — deferred to Phase 3.2 (collaboration features)
- **Blob storage for large findings** — deferred; assume findings fit in SQLite text
- **Time-travel/versioning UI** — deferred; schema supports history but UI is future

## Assumptions

1. Single-user per notebook for now (no concurrent edits)
2. SQLite is sufficient for MVP (transition to PostgreSQL in Phase 6 if needed)
3. Notebooks stay in user's local environment (no cross-env sync in Phase 3 — that's Phase 3.2+)
4. No compression/archival of old findings yet
