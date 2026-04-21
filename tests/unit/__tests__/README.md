# Test Conventions

## Directory Structure

```
__tests__/           Unit & integration tests (Vitest)
  helpers/           Shared mock factories and utilities
  components/        React component tests
  lib/               Library/service tests
  security/          Auth & security tests
tests/               Playwright e2e tests
```

## File Naming

| Pattern | Purpose |
|---------|---------|
| `*.test.ts` | Unit tests |
| `*.test.tsx` | Component tests |
| `*.integration.test.ts` | Integration tests (real DB, etc.) |

## Test Structure

```typescript
describe("ServiceName", () => {
  let db: IDatabase;

  beforeEach(() => {
    db = createMockDB();
  });

  describe("methodName", () => {
    it("should do the expected thing", async () => {
      // arrange
      const user = createMockUser({ role: "business_user" });

      // act
      const result = await service.doSomething(user);

      // assert
      expect(result).toBeDefined();
    });
  });
});
```

## Mocking

### Shared helpers (`__tests__/helpers/`)

Use the pre-built factories for common mocks:

```typescript
import {
  createMockDB,
  createMockUser,
  createMockNextRequest,
} from "@tests/helpers";
```

- `createMockDB(overrides?)` -- mock `IDatabase` with all methods stubbed
- `createMockDBWithRows(rows)` -- mock DB that returns specific rows
- `createMockUser(overrides?)` -- mock `SessionUser` (defaults to admin)
- `createMockUserWithRole(role)` -- shorthand for a specific role
- `mockAuthenticatedRequest()` -- `Request` with session cookie
- `mockUnauthenticatedRequest()` -- bare `Request`
- `createMockNextRequest(options)` -- `NextRequest` factory
- `createMockPostRequest(body)` -- shorthand JSON POST

### Module mocks

Use `vi.mock()` at the top of the file for module-level mocking:

```typescript
vi.mock("@/lib/db", () => ({
  getDB: vi.fn().mockReturnValue(createMockDB()),
}));
```

### Inline spies

Use `vi.spyOn()` when you need to observe calls without replacing behavior:

```typescript
const spy = vi.spyOn(console, "error").mockImplementation(() => {});
```

## Guidelines

1. **Arrange-Act-Assert** -- keep the three phases visually distinct.
2. **One assertion per concept** -- multiple `expect` calls are fine if they assert the same logical outcome.
3. **No test interdependence** -- each test must pass in isolation.
4. **Clean up** -- use `afterEach` or Vitest's automatic cleanup. Never leak state.
5. **Descriptive names** -- `it("should return 401 when session is missing")` not `it("works")`.
