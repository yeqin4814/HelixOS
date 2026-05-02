# Testing
last_mapped: 2026-05-01

## Framework

- **Unit/Integration:** [Vitest](https://vitest.dev/) with `@testing-library/react` and `@testing-library/jest-dom`
- **E2E:** [Playwright](https://playwright.dev/)
- Root config: `vitest.config.ts` (node environment, for lib/integration tests)
- Unit component config: `tests/unit/vitest.config.mts` (jsdom environment, for React components)

## Structure

Two test locations co-exist:

```
tests/
├── *.spec.ts          # Playwright E2E specs (e.g., notebook-ralph.spec.ts)
├── *.test.ts          # Vitest integration tests (e.g., protocol-engine-loop.test.ts)
├── unit/
│   ├── __tests__/     # Vitest unit tests — security, infrastructure, toast, etc.
│   ├── components/    # Component render tests (React Testing Library)
│   ├── lib/           # Library unit tests
│   └── vitest.config.mts
lib/
├── hooks/use-*.test.ts        # Co-located hook tests
├── domain/**/*.test.ts        # Co-located domain logic tests
└── actions/**/*.test.ts       # Co-located server action tests
app/api/**/route.test.ts       # Co-located API route tests
```

**Naming:** `filename.test.ts(x)` for Vitest; `filename.spec.ts` for Playwright E2E.

## Test Types

**Unit Tests (Vitest, node env):**
- Location: `tests/unit/__tests__/`, `lib/**/*.test.ts`
- Run with `vitest.config.ts` (node) or `tests/unit/vitest.config.mts` (jsdom)
- Target: logic functions, hooks, domain services, API route handlers

**Component Tests (Vitest + jsdom):**
- Location: `tests/unit/components/`
- Uses `@testing-library/react` `render` + `screen` queries
- Config: `tests/unit/vitest.config.mts` with jsdom environment and react plugin

**E2E Tests (Playwright):**
- Location: `tests/*.spec.ts`
- Config: `playwright.config.ts` — runs against `http://localhost:3000`
- Projects: `chromium` (default) and `steel` (remote CDP browser)
- Auth storage state: `tests/.auth/storage-state.json`

## Mocking Patterns

`vi.mock()` called at module top-level before imports:

```ts
// tests/unit/__tests__/security/ssrf-proxy.test.ts
vi.mock("axios", () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: { ok: true } }),
    post: vi.fn().mockResolvedValue({ data: { ok: true } }),
  },
}));

vi.mock("@/lib/api/route-security", () => ({
  requireAuthenticated: (...args: unknown[]) => mockRequireAuthenticated(...args),
}));
```

Mock session/auth pattern:
```ts
// Inline factory for mock session objects
const mockSession = (role: string | null) => ({
    user: { role, email: "test@example.com", name: "Test User", id: "1" },
    expires: new Date().toISOString()
}) as any
```

Environment variable manipulation in tests:
```ts
const originalEnv = { ...process.env };
afterEach(() => {
    process.env = { ...originalEnv };
    vi.resetModules();
});
```

`vi.mocked()` used for typed mock access: `vi.mocked(authService.getSession).mockResolvedValue(null)`

## Running Tests

```bash
npm run test              # Run Vitest (watches by default)
npm run test:coverage     # Run Vitest with v8 coverage report

# Unit tests with jsdom (components)
cd tests/unit && npx vitest run

# E2E
npx playwright test       # All Playwright specs
npx playwright test --project=chromium
```

## Coverage

- Provider: `v8`
- Reports: `text`, `json`, `html` → `tests/unit/coverage/`
- **Thresholds (enforced):** 60% lines, functions, branches, statements
- Includes: `lib/**/*.ts`, `app/**/*.ts`, `app/**/*.tsx`
- Excludes: `node_modules`, `*.test.*`, `*.spec.*`, `types.ts`, `lib/db/mock.ts`
