# Multi-Tenant Data Layer Design

## Status: DESIGN PHASE — utilities created, no existing queries modified

## Current State
- Single-tenant SQLite/Turso via `IDatabase` abstraction (`lib/db/types.ts`)
- `createDatabase()` factory in `lib/db/index.ts`

## Tenant Utilities Created

### `lib/tenant/types.ts`
- `TenantId` — string type alias
- `TenantConfig` — tenant metadata (id, display name, optional per-tenant DB URL)
- `ITenantContext` — interface for tenant context

### `lib/tenant/context.ts`
- `TenantContext` class — AsyncLocalStorage-backed tenant scoping
- `TenantContext.current()` — returns active tenant (defaults to `"default"`)
- `withTenant(tenantId, fn)` — runs async function in tenant scope
- Prevents nested/re-entrant tenant switching (throws `TenantContextError`)
- Validates tenant IDs: non-empty, alphanumeric + hyphens

### `lib/tenant/filter.ts`
- `TenantFilter.apply(sql, tenantId, args?)` — appends `WHERE/AND tenant_id = ?` to queries

### `lib/tenant/errors.ts`
- `TenantError` — base class
- `InvalidTenantError` — bad tenant ID format
- `TenantContextError` — misuse of tenant scoping (e.g., nesting)

## Migration Path

### Phase 1 (DONE): Design utilities
Create `TenantContext`, `TenantFilter`, error types, and tests.

### Phase 2: Schema migration
Add `tenant_id TEXT NOT NULL DEFAULT 'default'` column to all tables.
Create composite indexes on `(tenant_id, <existing_pk>)`.

### Phase 3: Wrap IDatabase
Create `TenantAwareDB implements IDatabase` that:
1. Reads `TenantContext.current()` on every query
2. Applies `TenantFilter` to all SELECT/UPDATE/DELETE statements
3. Injects `tenant_id` into all INSERT statements
4. Delegates to the underlying `IDatabase`

### Phase 4: Wire up
Replace `export const db` with a tenant-aware wrapper.
Add tenant resolution middleware (from auth token / subdomain / header).

### Phase 5: Per-tenant databases (optional)
Use `TenantConfig.databaseUrl` to route tenants to separate Turso databases
for full isolation.
