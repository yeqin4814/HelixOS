# Domain Module Pattern

> Canonical structure for all domain modules in Helix OS. Every route domain follows this pattern.

## Directory Structure

```
lib/domains/{domain-name}/
├── types.ts          # Domain-specific types and interfaces
├── actions.ts        # Server actions (use withActionHandler)
├── repository.ts     # Data access layer (uses IDatabase)
├── validation.ts     # Zod schemas for input validation
└── errors.ts         # Domain-specific error types

app/{domain-name}/
├── page.tsx          # Route page component
├── error.tsx         # Route-level error boundary (optional)
├── loading.tsx       # Loading state (optional)
└── layout.tsx        # Layout (optional)

components/{domain-name}/
├── {Component}.tsx   # UI components
└── hooks/
    └── use-{domain}.ts  # Client-side hooks (Zustand store or custom)

__tests__/{domain-name}/
├── actions.test.ts
├── repository.test.ts
└── validation.test.ts
```

## Key Rules

1. **Server actions ALWAYS use `withActionHandler`** and return `ActionResult<T>` (from `lib/actions/action-result.ts`)
2. **Data access ALWAYS goes through a repository** that accepts `IDatabase` (from `lib/db/types.ts`)
3. **Input validation ALWAYS uses Zod schemas** — no hand-rolled validation functions
4. **Error handling uses typed errors** — domain DB errors extend `DatabaseError` from `lib/db/errors.ts`
5. **No direct DB access from components or route handlers**
6. **No business logic in route handlers** — delegate to server actions

## Layer Responsibilities

### `types.ts`
Domain-specific TypeScript types and interfaces. No runtime code, no imports from other layers.

### `validation.ts`
Zod schemas for every input boundary (server action parameters, form inputs). Schemas are the single source of truth for both runtime validation and TypeScript types via `z.infer<>`.

### `repository.ts`
All SQL/database operations. Accepts `IDatabase` via constructor or parameter — never imports `db` directly. This makes it testable with `MockDB` from `lib/db/mock.ts`.

```ts
import { IDatabase } from "@/lib/db/types"

export class NotebookRepository {
  constructor(private db: IDatabase) {}

  async list(): Promise<Notebook[]> {
    const rows = await this.db.query("SELECT * FROM notebooks ORDER BY updated_at DESC")
    return rows.map(mapRow)
  }
}
```

### `actions.ts`
Server actions that compose validation → repository → response. Always `"use server"`, always `withActionHandler`.

```ts
"use server"

import { withActionHandler } from "@/lib/actions/action-result"
import { createNotebookSchema } from "./validation"
import { NotebookRepository } from "./repository"
import { db } from "@/lib/db"

const repo = new NotebookRepository(db)

export async function createNotebook(input: unknown) {
  return withActionHandler(async () => {
    const parsed = createNotebookSchema.parse(input)
    return repo.create(parsed.name, parsed.description)
  })
}
```

### `errors.ts`
Domain-specific error classes. DB-related errors extend `DatabaseError`:

```ts
import { DatabaseError } from "@/lib/db/errors"

export class NotebookNotFoundError extends DatabaseError {
  constructor(id: string) {
    super(`Notebook ${id} not found`, "QUERY_FAILED")
  }
}
```

### `hooks/use-{domain}.ts`
Client-side Zustand store that calls server actions and manages UI state. Never contains business logic or direct DB access.

## Infrastructure Reference

| File | Purpose |
|------|---------|
| `lib/actions/action-result.ts` | `ActionResult<T>` type + `withActionHandler` wrapper |
| `lib/db/types.ts` | `IDatabase` interface |
| `lib/db/index.ts` | `db` singleton (factory picks Local vs Remote) |
| `lib/db/errors.ts` | `DatabaseError` class + `classifyDatabaseError` |
| `lib/db/mock.ts` | `MockDB` for testing |

---

## Before/After: Research Notebook Domain

### Before (current)

The Research domain works but doesn't follow a consistent pattern:

```
lib/actions/research/                    # Flat bag of 18+ action files
├── native-notebook-actions.ts           # Mixed: DB queries + mapping + server actions in one file
├── discovery-actions.ts                 # Server actions
├── wiki-repository.ts                   # ✓ Repository pattern (good), but imports `db` directly
├── validation.ts                        # Hand-rolled validation (no Zod)
├── error-handler.ts                     # Custom error handling
├── synthesis-actions.ts                 # Server actions
├── sources/                             # External API integrations
│   ├── pubmed-search.ts
│   ├── cochrane-search.ts
│   └── clinical-trials-search.ts
└── utils/                               # Shared utilities
    ├── deduplication.ts
    └── ranking.ts

components/research-notebook/            # UI components
├── context/ResearchLayoutContext.tsx     # React context (not Zustand)
├── hooks/useLayoutState.ts              # Layout hook
├── layout/                              # Layout components
├── discovery-cards/                     # Card components
└── ...40+ component files

lib/store/use-native-notebooks.ts        # Zustand store (separate from domain)
```

**Problems:**
- `native-notebook-actions.ts` has raw SQL, row mapping, AND server actions (378 lines, 3 responsibilities)
- `validation.ts` uses hand-rolled functions instead of Zod schemas
- `wiki-repository.ts` imports `db` directly — not injectable, harder to test
- Types live in a global `types/research.ts` instead of with the domain
- No `errors.ts` — errors are strings
- Zustand store is in `lib/store/`, disconnected from the domain

### After (target structure)

```
lib/domains/research-notebook/
├── types.ts                    # ResearchNotebook, FindingCard, NativeResearchNote, etc.
├── actions.ts                  # All server actions, using withActionHandler
├── repository.ts               # All SQL — accepts IDatabase, injectable
├── validation.ts               # Zod schemas: createNotebookSchema, searchQuerySchema, etc.
├── errors.ts                   # NotebookNotFoundError, DuplicateFindingError, etc.
└── sources/                    # External API integrations (PubMed, Cochrane, etc.)
    ├── pubmed.ts
    ├── cochrane.ts
    └── clinical-trials.ts

app/research-notebook/
├── page.tsx

components/research-notebook/
├── hooks/
│   └── use-notebooks.ts        # Zustand store, co-located with domain
├── layout/
├── discovery-cards/
└── ...

__tests__/research-notebook/
├── actions.test.ts
├── repository.test.ts
└── validation.test.ts
```

### Concrete changes illustrated

**Validation — before:**
```ts
// Hand-rolled, no Zod, no type inference
export function validateSearchQuery(query: string): ValidationResult {
  if (!query) return { valid: false, error: 'Query cannot be empty' }
  if (query.length < 2) return { valid: false, error: 'Query must be at least 2 characters' }
  if (query.length > 500) return { valid: false, error: 'Query cannot exceed 500 characters' }
  return { valid: true }
}
```

**Validation — after:**
```ts
import { z } from "zod"

export const searchQuerySchema = z.object({
  query: z.string().min(2, "Query must be at least 2 characters").max(500),
})

export const createNotebookSchema = z.object({
  name: z.string().min(1, "Name required").max(100),
  description: z.string().optional(),
})

export const notebookIdSchema = z.object({
  id: z.string().uuid(),
})

// Types derived from schemas
export type SearchQueryInput = z.infer<typeof searchQuerySchema>
export type CreateNotebookInput = z.infer<typeof createNotebookSchema>
```

**Repository — before:**
```ts
// Imports db directly — not testable without mocking module
import { db } from "@/lib/db"

export const WikiRepository = {
  async getWikiSections(notebookId: string): Promise<WikiSection[]> {
    return await db.query("SELECT * FROM ...", [notebookId]) as any[]
  },
}
```

**Repository — after:**
```ts
import { IDatabase } from "@/lib/db/types"
import { WikiSection } from "./types"

export class WikiRepository {
  constructor(private db: IDatabase) {}

  async getWikiSections(notebookId: string): Promise<WikiSection[]> {
    const rows = await this.db.query("SELECT * FROM ...", [notebookId])
    return rows.map(this.mapSection)
  }

  private mapSection(row: Record<string, unknown>): WikiSection { /* ... */ }
}
```

**Server action — before:**
```ts
"use server"
import { db } from "@/lib/db"

export async function listNativeNotebooks() {
  try {
    const rows = await db.query("SELECT * FROM research_notebooks ...")
    // ...80 lines of mapping, nested queries, error handling
    return { success: true, data: notebooks }
  } catch (err) {
    return { success: false, error: String(err) }
  }
}
```

**Server action — after:**
```ts
"use server"
import { withActionHandler } from "@/lib/actions/action-result"
import { NotebookRepository } from "./repository"
import { db } from "@/lib/db"

const repo = new NotebookRepository(db)

export async function listNotebooks() {
  return withActionHandler(() => repo.list())
}

export async function createNotebook(input: unknown) {
  return withActionHandler(async () => {
    const parsed = createNotebookSchema.parse(input)
    return repo.create(parsed.name, parsed.description)
  })
}
```

## Migration Strategy

Do **not** refactor domains proactively. Apply this pattern when a domain is touched for feature work or bug fixes. Steps:

1. Create `lib/domains/{name}/` with the five standard files
2. Move types, validation, and DB access into the new structure
3. Update imports in components and route handlers
4. Add tests in `__tests__/{name}/`
5. Delete the old scattered files
