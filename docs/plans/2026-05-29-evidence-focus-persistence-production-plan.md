# Evidence Focus Persistence Production Plan

> For implementation teams: use this as the source of truth for persisting TA/Product focus and related dynamic content (IEP synthesis, Medical Intelligence, Evidence Agent outputs) in production.

## Goal

Persist TA/Product-driven dynamic content as a production-grade system with deterministic behavior, cross-session continuity, cross-device continuity, and auditable artifact history.

## Scope

- In scope:
  - Focus state persistence for Therapeutic Area + Product
  - URL-shareable focus context
  - Server persistence for focus and generated artifacts
  - Versioned artifacts for IEP synthesis, Medical Intelligence, and Evidence Agent outputs
  - Observability and rollback controls
- Out of scope:
  - Model quality improvements for Evidence Agent content
  - New artifact generation pipelines beyond existing modal/agent entry points

## Non-Functional Requirements

- Availability target: 99.9% for focus/artifact read endpoints
- p95 latency:
  - Focus read/write: <= 200ms
  - Artifact read: <= 500ms
- Durability:
  - No silent overwrite without version check
  - Artifact history retained
- Security:
  - AuthN/AuthZ enforced per workspace
  - Server validation for TA/Product vocabulary

## State Precedence (Deterministic)

Resolution order on page load:

1. URL params (`ta`, `product`) if present and valid
2. Server persisted focus state for user/workspace
3. Local cache (`localStorage`) fallback
4. Application default

Write-back behavior:

1. On selector change, update URL immediately
2. Optimistically update UI
3. Debounced server upsert (500ms)
4. Mirror to local cache

## Data Model (Postgres)

### Table 1: `evidence_focus_state`

- Purpose: canonical latest focus per user/workspace

```sql
create table if not exists evidence_focus_state (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null,
  user_id text not null,
  therapeutic_area text not null,
  product text not null,
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

create index if not exists idx_evidence_focus_state_workspace_user
  on evidence_focus_state (workspace_id, user_id);
```

### Table 2: `evidence_artifacts`

- Purpose: latest artifact by TA/Product/type

```sql
create table if not exists evidence_artifacts (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null,
  created_by text not null,
  therapeutic_area text not null,
  product text not null,
  artifact_type text not null,
  status text not null default 'active',
  payload_json jsonb not null,
  payload_hash text not null,
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (workspace_id, therapeutic_area, product, artifact_type)
);

create index if not exists idx_evidence_artifacts_lookup
  on evidence_artifacts (workspace_id, therapeutic_area, product, artifact_type);
```

### Table 3: `evidence_artifact_versions`

- Purpose: immutable artifact history

```sql
create table if not exists evidence_artifact_versions (
  id uuid primary key default gen_random_uuid(),
  artifact_id uuid not null references evidence_artifacts(id) on delete cascade,
  version integer not null,
  payload_json jsonb not null,
  payload_hash text not null,
  changed_by text not null,
  change_reason text,
  created_at timestamptz not null default now(),
  unique (artifact_id, version)
);

create index if not exists idx_evidence_artifact_versions_artifact_id
  on evidence_artifact_versions (artifact_id, version desc);
```

### Table 4: `evidence_audit_log`

- Purpose: compliance traceability

```sql
create table if not exists evidence_audit_log (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null,
  user_id text not null,
  action text not null,
  target_type text not null,
  target_id text not null,
  request_id text,
  before_hash text,
  after_hash text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_evidence_audit_log_workspace_time
  on evidence_audit_log (workspace_id, created_at desc);
```

## API Contracts

### 1) `GET /api/evidence/focus-state`

- Response `200`:

```json
{
  "workspaceId": "helix-internal",
  "userId": "user_123",
  "therapeuticArea": "Virology",
  "product": "Yeztugo (lenacapavir)",
  "version": 3,
  "updatedAt": "2026-05-29T12:00:00.000Z"
}
```

### 2) `PUT /api/evidence/focus-state`

- Request:

```json
{
  "therapeuticArea": "Virology",
  "product": "Yeztugo (lenacapavir)",
  "expectedVersion": 3
}
```

- Response `200`:

```json
{
  "ok": true,
  "version": 4,
  "updatedAt": "2026-05-29T12:00:10.000Z"
}
```

- Response `409` (version mismatch):

```json
{
  "ok": false,
  "code": "VERSION_CONFLICT",
  "serverVersion": 5
}
```

### 3) `GET /api/evidence/artifacts?ta=&product=&type=`

- Response `200`:

```json
{
  "artifact": {
    "id": "...",
    "therapeuticArea": "Virology",
    "product": "Yeztugo (lenacapavir)",
    "artifactType": "iep_synthesis",
    "version": 2,
    "payload": {},
    "updatedAt": "2026-05-29T12:01:00.000Z"
  }
}
```

### 4) `POST /api/evidence/artifacts`

- Request:

```json
{
  "therapeuticArea": "Virology",
  "product": "Yeztugo (lenacapavir)",
  "artifactType": "medical_intelligence",
  "payload": {},
  "changeReason": "Regenerated from latest field signals",
  "expectedVersion": 2
}
```

### 5) `GET /api/evidence/artifacts/:id/versions`

- Response `200`:

```json
{
  "versions": [
    { "version": 3, "createdAt": "...", "changedBy": "...", "changeReason": "..." },
    { "version": 2, "createdAt": "...", "changedBy": "...", "changeReason": "..." }
  ]
}
```

## Frontend Integration Plan

Primary integration files:

- [components/features/evidence-center/hooks/use-evidence-portfolio.ts](components/features/evidence-center/hooks/use-evidence-portfolio.ts)
- [app/evidence-center/layout.tsx](app/evidence-center/layout.tsx)
- [app/evidence-center/page.tsx](app/evidence-center/page.tsx)
- [components/features/evidence-center/IEPSynthesisView.tsx](components/features/evidence-center/IEPSynthesisView.tsx)
- [components/features/evidence-center/MedicalIntelligenceModal.tsx](components/features/evidence-center/MedicalIntelligenceModal.tsx)
- [components/features/evidence-center/EvidenceAgentModal.tsx](components/features/evidence-center/EvidenceAgentModal.tsx)

Implementation details:

1. Extend `useEvidencePortfolio` with hydration state machine:
   - `status`: `hydrating | ready | error`
   - `source`: `url | server | local | default`
2. Parse URL params and validate against controlled options
3. If URL absent, fetch server focus-state
4. Mirror final resolved state into URL and local storage
5. Debounced `PUT /focus-state` on user changes

## Backend Integration Plan

Primary files to add:

- `app/api/evidence/focus-state/route.ts`
- `app/api/evidence/artifacts/route.ts`
- `app/api/evidence/artifacts/[id]/versions/route.ts`
- `lib/server/evidence-persistence.ts`
- `lib/server/evidence-validation.ts`

Persistence adapter responsibilities:

1. Auth workspace/user extraction
2. TA/Product vocabulary validation
3. Optimistic concurrency checks
4. Version increment and history append
5. Audit log emission

## Cache Strategy

- Client cache key:
  - `focus:{workspaceId}:{userId}`
  - `artifact:{workspaceId}:{ta}:{product}:{type}`
- Use stale-while-revalidate for reads
- Invalidate artifact keys after successful writes
- TTL guidance:
  - focus state: 30s
  - artifacts: 60s

## Feature Flags

Add runtime flags:

- `EVIDENCE_FOCUS_SERVER_PERSISTENCE_ENABLED`
- `EVIDENCE_ARTIFACT_VERSIONING_ENABLED`
- `EVIDENCE_AUDIT_LOG_ENABLED`

Rollout order:

1. Enable focus read path (GET only)
2. Enable focus write path (PUT)
3. Enable artifact persistence
4. Enable artifact versioning and audit logging

## Migration Plan

### Migration 1

- Create `evidence_focus_state`
- Backfill optional default from existing user preferences if available

### Migration 2

- Create `evidence_artifacts` and `evidence_artifact_versions`
- Seed existing static mock artifacts if needed for read compatibility

### Migration 3

- Create `evidence_audit_log`
- Gate writes behind feature flag

## Testing Plan

### Unit

1. Focus precedence resolution (`url > server > local > default`)
2. TA/Product validation rejects invalid combinations
3. Version conflict behavior on writes

### Integration

1. `focus-state` API contract tests
2. artifact upsert + version append behavior
3. audit rows emitted for mutations

### E2E

1. Set focus to Yeztugo, refresh, state preserved
2. Open IEP Synthesis and Medical Intelligence, confirm Yeztugo payload
3. Open Evidence Agent quick actions and confirm Yeztugo-specific context

## Observability

Emit metrics:

- `evidence_focus_get_latency_ms`
- `evidence_focus_put_latency_ms`
- `evidence_artifact_get_latency_ms`
- `evidence_artifact_post_latency_ms`
- `evidence_version_conflicts_total`
- `evidence_persistence_errors_total`

Log fields:

- `requestId`, `workspaceId`, `userId`, `therapeuticArea`, `product`, `artifactType`, `result`

## Execution Tasks (Implementation-Ready)

### Task 1: Data Layer

- [ ] Add migrations for all four tables
- [ ] Add persistence module in `lib/server/evidence-persistence.ts`
- [ ] Add schema validation module in `lib/server/evidence-validation.ts`

### Task 2: API Layer

- [ ] Implement `GET/PUT /api/evidence/focus-state`
- [ ] Implement `GET/POST /api/evidence/artifacts`
- [ ] Implement `GET /api/evidence/artifacts/:id/versions`

### Task 3: Frontend State Hydration

- [ ] Add URL parse/write logic in portfolio hook
- [ ] Add server hydration and debounced persistence
- [ ] Add local cache fallback and invalidation

### Task 4: Artifact Persistence Wiring

- [ ] Save IEP synthesis payload by TA/Product when generated/opened
- [ ] Save Medical Intelligence payload by TA/Product when generated/opened
- [ ] Save Evidence Agent outputs with artifact type `agent_response`

### Task 5: Verification and Rollout

- [ ] Add unit + integration tests
- [ ] Add E2E flow for Yeztugo persistence
- [ ] Enable flags progressively in non-prod, then prod

## Operational Runbook Notes

- On `409 VERSION_CONFLICT`, client should re-fetch and surface non-blocking toast: "Focus updated elsewhere; reloaded latest context."
- On persistence failure, keep UI state but mark as unsynced and retry with exponential backoff.
- Keep all writes idempotent via `(workspace_id, ta, product, artifact_type)` uniqueness and version checks.

## Acceptance Criteria

1. Selecting TA/Product persists across refresh and browser restart.
2. Sharing URL with `ta` and `product` reproduces the same focus context.
3. IEP Synthesis and Medical Intelligence open with persisted Yeztugo content when Yeztugo is focused.
4. Evidence Agent quick actions generate and persist context-aware outputs by TA/Product.
5. Version history and audit trail are queryable for all artifact mutations.
