# Coding Conventions
last_mapped: 2026-05-01

## Language Style

- **TypeScript** with `strict: true` — all files must be type-safe; `no-explicit-any` rule is turned OFF (see `eslint.config.mjs`)
- Target: `ES2017`, module resolution: `bundler`
- JSX transform: `react-jsx` (no need to import React for JSX in most files)
- `isolatedModules: true` — avoid const enums and namespace merges
- Client components must use `"use client"` directive at the top of the file

## Component Patterns

Components are named function exports (not arrow function assignments at module level):

```tsx
// components/features/product-card.tsx
export function ProductCard({ product, onRequestAccess, showAccessActions = false, index = 0 }: ProductCardProps) {
    // ...
}
```

Props interface defined inline above the component:
```tsx
interface ProductCardProps {
    product: DataProduct
    onRequestAccess?: (product: DataProduct) => void
    showAccessActions?: boolean
    index?: number
}
```

- Default prop values declared in destructuring signature, not with `defaultProps`
- `data-testid` attributes added to root elements for testability: `data-testid={`product-card-${product.id}`}`
- Animations use `framer-motion` `<motion.div>` wrappers

## Naming Conventions

**Files:**
- React components: `kebab-case.tsx` (e.g., `product-card.tsx`, `access-status-badge.tsx`)
- Hooks: `use-kebab-case.ts` (e.g., `use-domain-stats.ts`, `use-chat.ts`)
- Services: `kebab-case-service.ts` (e.g., `marketplace-service.ts`)
- API routes: Next.js convention `route.ts` in `app/api/[resource]/`
- Test files: co-located as `filename.test.ts(x)` OR in `tests/unit/`

**Functions and Variables:**
- camelCase for all functions and variables
- PascalCase for React components, types, interfaces, and classes
- `SCREAMING_SNAKE_CASE` for module-level constants (e.g., `ALLOWED_PATHS`, `DEV_BYPASS`)

**Types:**
- Interfaces preferred over type aliases for object shapes
- Types imported with `import type { ... }` syntax

## State Management

- **Local state:** React `useState` hooks
- **Shared context:** React Context API with custom Provider + hook pattern

```tsx
// Pattern: context + provider + hook in one file
// components/auth/demo-role-context.tsx
const DemoRoleContext = createContext<DemoRoleContextType | undefined>(undefined)

export function DemoRoleProvider({ children }: { children: ReactNode }) { ... }

export function useDemoRole() {
    const context = useContext(DemoRoleContext)
    if (context === undefined) {
        throw new Error("useDemoRole must be used within a DemoRoleProvider")
    }
    return context
}
```

- **Server state:** Next.js server actions and API routes; data fetched via `fetch` or service layer
- No global state management library (no Zustand, Redux, Jotai)
- Hydration guards handled with `isHydrated` boolean state pattern

## Error Handling

**API Routes:** Wrap handler body in `try/catch`, log with `console.error`, return `NextResponse.json({ error: "..." }, { status: 500 })`:

```ts
// app/api/marketplace/products/route.ts
export async function GET(req: NextRequest) {
    try {
        const products = await marketplaceService.listDataProducts();
        return NextResponse.json(products);
    } catch (error) {
        console.error("Failed to fetch data products:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
```

**Auth guard pattern** — check result before continuing:
```ts
const auth = await requireAuthenticated(req);
if ("response" in auth) return auth.response;
```

**Context hooks:** Throw descriptive `Error` if used outside provider (see `useDemoRole` above).

## API Patterns

- All routes in `app/api/[resource]/route.ts` using Next.js App Router conventions
- HTTP method functions exported as named: `GET`, `POST`, `PUT`, `DELETE`
- Auth enforced with `requireAuthenticated` from `@/lib/api/route-security`
- Input parsed from `req.json()` with validation before use
- SSRF protection in proxy routes: allowlist validation of endpoint paths (`ALLOWED_PATHS`, pattern in `app/api/nexus/route.ts`)
- Response shape: plain JSON objects; errors as `{ error: string }` with appropriate HTTP status

## Import Conventions

**Path Aliases** (from `tsconfig.json`):
- `@/*` → project root (e.g., `@/lib/utils`, `@/components/atomic/button`)
- `@/hooks/*` → `./lib/hooks/*`
- `@/context/*` → `./lib/context/*`
- `@helix/core-domain` → `packages/core/domain/src`
- `@helix/core-db` → `packages/core/db/src`
- `@helix/agents` → `packages/core/agents/src`
- `@helix/evidence-center` → `packages/domains/evidence-center/src`

**Import ordering** (observed pattern, no enforced sorter):
1. Third-party packages (e.g., `framer-motion`, `lucide-react`)
2. Internal `@/components/*` imports
3. Internal `@helix/*` monorepo package imports
4. Internal `@/lib/*` utility imports

No barrel files observed in application code — imports are direct to source files.
