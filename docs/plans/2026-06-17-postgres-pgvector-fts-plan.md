# Postgres + pgvector + FTS Implementation Plan

> Goal: replace the current memory-layer retrieval path with a Postgres-first design that supports deterministic persistence, semantic retrieval through pgvector, lexical retrieval through FTS, and tenant-safe access patterns.

## Why this plan exists

Helix already has a strong SQL backbone, audit-oriented workflows, and several features that need both structured lookup and semantic recall. The memory layer needs to be:

- auditable
- tenant-aware
- easy to query with deterministic filters
- fast enough for interactive use
- compatible with the existing MCP / service seams

Postgres gives us the system of record. pgvector gives us semantic retrieval. FTS covers exact and near-exact lexical matching. Together they let us keep one authoritative storage layer instead of splitting truth across multiple systems.

## Scope

### In scope

- PostgreSQL as the canonical persistence layer for memory records
- pgvector for embeddings and similarity search
- FTS for lexical recall and keyword-heavy queries
- row-level tenant scoping and workspace scoping
- versioned writes for memory updates and deletes
- a retrieval API/service boundary that can serve both app UI and agent/MCP consumers
- evaluation and verification for latency, retrieval quality, and tenant isolation

### Out of scope

- replacing every existing search or knowledge subsystem in one shot
- model quality tuning beyond the minimum needed for retrieval validation
- graph-native memory features unless they are explicitly required by the memory contract
- broad UI redesign unrelated to memory retrieval or authoring

## Core design decisions

### 1. Postgres is the source of truth

All memory content, metadata, embeddings, and audit history live in Postgres. Any cache or index is derived from that store.

### 2. Semantic and lexical retrieval are separate but combined at query time

- pgvector handles semantic similarity
- FTS handles keyword and exact-match recall
- the retrieval service merges both result sets with a weighted ranker

### 3. Tenant isolation is enforced in the database and in the service layer

- every query is scoped by workspace and tenant identifiers
- read paths must not rely on client-side filtering
- write paths must stamp tenant metadata at insert time

### 4. Updates are versioned, not overwritten blindly

- the latest row is the active record
- historical revisions remain queryable
- delete is soft by default, with a clear hard-delete administrative path if needed

## Proposed schema

### `memory_items`

Canonical memory records.

- `id uuid primary key`
- `workspace_id text not null`
- `tenant_id text not null`
- `memory_type text not null`
- `title text`
- `content text not null`
- `content_tsv tsvector generated always as (...) stored` or maintained by trigger
- `embedding vector(<dims>) not null`
- `metadata jsonb not null default '{}'::jsonb`
- `source text`
- `source_ref text`
- `created_by text`
- `updated_by text`
- `version integer not null default 1`
- `status text not null default 'active'`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`
- `deleted_at timestamptz null`

Indexes:

- `ivfflat` or `hnsw` on `embedding`
- GIN on `content_tsv`
- btree on `(workspace_id, tenant_id, status, updated_at desc)`
- optional GIN on `metadata`

### `memory_item_versions`

Immutable history.

- `id uuid primary key`
- `memory_item_id uuid not null references memory_items(id)`
- `version integer not null`
- `content text not null`
- `embedding vector(<dims>) not null`
- `metadata jsonb not null`
- `change_reason text`
- `changed_by text`
- `created_at timestamptz not null default now()`

### `memory_audit_log`

Traceability and compliance.

- `id uuid primary key`
- `workspace_id text not null`
- `tenant_id text not null`
- `action text not null`
- `target_id uuid`
- `request_id text`
- `before_hash text`
- `after_hash text`
- `metadata jsonb`
- `created_at timestamptz not null default now()`

## Retrieval contract

### Semantic search

- query embedding generated at request time
- similarity search over `memory_items.embedding`
- filter by workspace, tenant, memory_type, status, and optional metadata predicates

### Lexical search

- `tsquery` over `content_tsv`
- rank by `ts_rank_cd` or similar weighting
- use lexical search as a high-precision path for exact strings, IDs, drug names, and citations

### Combined retrieval

- fetch top N from semantic path
- fetch top N from FTS path
- merge with a ranker that can weight freshness, semantic score, and lexical score
- return normalized result objects with provenance, version, and score breakdown

## API surface

### Memory write

- `POST /api/memory/items`
- create a new memory record
- generate embedding server-side
- update active record plus append version row

### Memory update

- `PUT /api/memory/items/:id`
- optimistic concurrency with `expectedVersion`
- append version history and update active row

### Memory delete

- `DELETE /api/memory/items/:id`
- default soft delete
- admin hard-delete path behind explicit permission

### Memory search

- `POST /api/memory/search`
- accepts:
  - `query`
  - `workspaceId`
  - `tenantId`
  - `memoryTypes`
  - `metadataFilters`
  - `mode: semantic | lexical | hybrid`
  - `limit`
  - `includeVersions`

### Memory fetch

- `GET /api/memory/items/:id`
- `GET /api/memory/items/:id/versions`

## Implementation phases

### Phase 1: Storage foundation

1. Add the Postgres schema and migration(s).
2. Enable pgvector extension in the target database environments.
3. Add FTS column maintenance and the required GIN index.
4. Define the repository interface for memory CRUD plus versioning.

Deliverable:
- schema exists
- migrations apply cleanly
- basic CRUD works in tests

### Phase 2: Embedding and indexing pipeline

1. Generate embeddings on write.
2. Persist embeddings in Postgres.
3. Add a server-side update path for re-embedding when content changes.
4. Validate vector dimensions and model compatibility.

Deliverable:
- new and updated records always have embeddings
- version history remains intact

### Phase 3: Retrieval service

1. Implement semantic search query path.
2. Implement lexical FTS query path.
3. Implement hybrid ranking and result normalization.
4. Add tenant and workspace filters to every query path.

Deliverable:
- search endpoints return stable, scored results
- semantic and lexical modes both work
- hybrid mode merges results deterministically

### Phase 4: App integration

1. Wire the new repository/service into the existing memory seam.
2. Update MCP/tool consumers to use the new retrieval contract.
3. Add app-level fallback behavior if the vector path is unavailable.
4. Preserve the current UI contracts and only replace the backend implementation details.

Deliverable:
- app and agent consumers can use the new store without changing their contract

### Phase 5: Migration and backfill

1. Backfill existing memory content into the new schema.
2. Generate embeddings for historical content.
3. Compare old vs new search quality on a sample set.
4. Cut over tenant-by-tenant or workspace-by-workspace.

Deliverable:
- historical data available in the new store
- rollback path validated

## Verification plan

### Functional checks

- create, update, delete, and version retrieval
- tenant isolation across workspaces
- lexical queries return expected exact matches
- semantic queries return relevant paraphrases
- hybrid queries outperform either path alone on mixed content

### Performance checks

- p95 write latency within target for embedding-enabled records
- p95 search latency within target for semantic, lexical, and hybrid modes
- concurrent read/write behavior under representative load

### Safety checks

- no cross-tenant leakage in search results
- no silent overwrite on update
- version history is preserved on every mutation
- audit log entries are emitted for every write and delete

### Regression checks

- existing memory callers keep the same contract
- MCP tools and API routes continue to work
- no change to unrelated app flows

## Acceptance criteria

- Postgres holds the authoritative memory record and its history
- pgvector powers semantic retrieval
- FTS powers lexical retrieval
- hybrid retrieval is exposed through one service boundary
- every query is tenant-scoped and workspace-scoped
- versioning and audit trails are queryable
- migration can be rolled out incrementally with rollback support

## Open questions

- Which embedding model and dimensionality should be the default?
- Should lexical and semantic ranking be blended equally, or should the ranker be tuned per memory type?
- Do we want one generic memory schema, or a small set of typed memory subtypes?
- Should the initial rollout keep the existing store as a shadow read source for comparison?
- Do we need row-level security in addition to service-layer scoping?

## Suggested next step

Turn this into a phase brief and then break it into vertical slices:

1. schema and migrations
2. repository and service boundary
3. semantic search
4. lexical search
5. hybrid ranking
6. migration/backfill
7. verification and cutover
