# Type Safety — Eliminating `any`

## Utility Types & Guards

Import from `@/lib/types`:

```ts
import {
  isRecord, isString, isNumber, isArray, isNonNull,
  assertDefined, exhaustiveCheck,
  type JsonValue, type JsonObject, type JsonArray,
  type SafeRecord, type UnknownRecord,
} from "@/lib/types";
```

### Replacing common `any` patterns

| Before | After |
|--------|-------|
| `Record<string, any>` | `SafeRecord<T>` or `UnknownRecord` |
| `data: any` (JSON) | `data: JsonValue` |
| `(x: any) => ...` | `(x: unknown) => ...` + type guard |
| `as any` | `assertDefined()` or proper narrowing |

### Type guards

```ts
const raw: unknown = await fetchData();
if (isRecord(raw) && isString(raw.name)) {
  console.log(raw.name); // string
}
```

### Assertions

```ts
const user = assertDefined(users.get(id), `User ${id} not found`);
```

### Exhaustive switches

```ts
type Status = "active" | "inactive";
switch (status) {
  case "active": return handle();
  case "inactive": return skip();
  default: return exhaustiveCheck(status); // compile error if case missed
}
```

## ESLint Configuration (gradual adoption)

Add to `.eslintrc` rules — **warning, not error** to avoid blocking existing code:

```json
{
  "rules": {
    "@typescript-eslint/no-explicit-any": "warn"
  }
}
```

This surfaces `any` usage in editor/CI without breaking the build, enabling gradual migration.
