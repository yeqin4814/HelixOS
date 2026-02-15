# SOLID Review — Helix OS Codebase Hardening

**Date:** 2026-02-11  
**Scope:** Full codebase audit against SOLID principles, clean code, and testability  
**Status:** Audit complete — actionable refactoring items identified

---

## Executive Summary

The codebase has a solid foundation with good ISP separation in domain types (`lib/domain/asset-types.ts`) and an extracted sidebar logic module. However, several high-impact SOLID violations exist — primarily **SRP violations in God Components**, **DIP violations through hardcoded concrete dependencies**, and **OCP violations in the agent layer**. The marketplace context has grown into an oversized coordinator, and the `platform-agents.ts` file is a 456-line monolith mixing tool definitions, sub-agent configuration, and platform orchestration.

### Severity Matrix

| Priority | Module | Violation | Impact |
|----------|--------|-----------|--------|
| 🔴 P0 | `platform-agents.ts` (456 lines) | **SRP**: God file — 5 agent definitions, 10+ tools, 3 subsystems | Unmaintainable, untestable |
| 🔴 P0 | `marketplace-context.tsx` (219 lines) | **SRP**: Mixes state, persistence, issue tracking, role sync | Change amplification |
| 🟡 P1 | `access-request-modal.tsx` (237 lines) | **SRP**: UI + state machine + LLM call + portal + routing | Can't unit-test steps |
| 🟡 P1 | `voltagent-config.ts` | **DIP**: Concrete provider hardcoded; `console.log` at import | Not swappable or testable |
| 🟡 P1 | `auth-context.tsx` | **SRP**: Auth + demo role + localStorage + server fallback | 4 responsibilities |
| 🟢 P2 | `product-card.tsx` (123 lines) | **OCP**: Access status rendering baked into card | Can't extend statuses |
| 🟢 P2 | `sidebar.tsx` | **OCP**: Navigation data defined inside component | Adding items = modifying |
| 🟢 P2 | Duplicate `AccessRequestModal` files | Two different files in two directories | Confusion, one is dead code |

---

## Detailed Findings

### 🔴 P0-1: `platform-agents.ts` — God File (SRP, OCP)

**File:** `lib/agents/platform-agents.ts` — 456 lines  
**Violation:** Single Responsibility, Open/Closed  

**Current state:** This single file defines:
- 4 tool definitions for Quality (freshness, volume, schema, validation)
- 5 Quality sub-agents (Watchman, Auditor, Investigator, Diagnostician, Governor)
- 1 Quality platform agent
- 2 tool definitions for Policy (search, compliance)
- 1 Policy platform agent with sub-agent definitions inline
- 2 tool definitions for Access (request, evaluate intent)
- 5 Access sub-agents (Gatekeeper, Advisor, Reviewer + others)
- 1 Access platform agent
- Reporting/Lineage tools and agents mixed in

**Why it matters:** Adding a new tool or agent to any subsystem requires modifying this single file. Testing any individual agent is impossible without loading the entire module. Circular dependency risk is high.

**Refactoring plan:**
```
lib/agents/
├── quality/
│   ├── tools.ts          # freshnessCheck, volumeCheck, schemaCheck, validationRule
│   ├── sub-agents.ts     # Watchman, Auditor, Investigator, Diagnostician, Governor
│   └── quality-agent.ts  # Platform agent composition only
├── policy/
│   ├── tools.ts
│   ├── sub-agents.ts
│   └── policy-agent.ts
├── access/
│   ├── tools.ts
│   ├── sub-agents.ts
│   └── access-agent.ts
├── reporting/
│   ├── tools.ts
│   └── reporting-agent.ts
└── registry.ts           # Only exports: { qualityAgent, policyAgent, accessAgent, ... }
```

Each tool file exports pure tool definitions. Each sub-agent file imports tools and exports agents. Each platform agent file composes sub-agents. The registry is the single entry point.

---

### 🔴 P0-2: `marketplace-context.tsx` — Overloaded Context (SRP, ISP)

**File:** `components/domain/marketplace/marketplace-context.tsx` — 219 lines  
**Violation:** Single Responsibility, Interface Segregation  

**Current state:** This context manages:
1. **Asset approval state** (approvedAssets array)
2. **Access request lifecycle** (add, approve, reject, escalate)
3. **Issue ticket creation** (side-effect of reject/escalate)
4. **localStorage persistence** (6 useEffect hooks for hydration/sync)
5. **Role synchronization** with AuthContext
6. **Issue state management** (independent concern)

**Why it matters:** Every component that needs `isAssetApproved()` also receives `escalateRequest`, `issues[]`, etc. This violates ISP. The persistence layer is tightly coupled to the state logic.

**Refactoring plan:**

```typescript
// Split into focused contexts:
// 1. AssetAccessContext — approval state only
// 2. AccessRequestContext — request lifecycle
// 3. IssueTracker — reactive issue creation (observer pattern)
// 4. Extract persistence into a custom hook: useLocalStorageSync()

// lib/hooks/use-local-storage-sync.ts
function useLocalStorageSync<T>(key: string, state: T, setState: (v: T) => void) { ... }

// contexts/asset-access-context.tsx
interface AssetAccessContextType {
    approvedAssets: string[]
    approveAsset: (id: string) => void
    isAssetApproved: (id: string) => boolean
}

// contexts/access-request-context.tsx  
interface AccessRequestContextType {
    requests: AccessRequest[]
    addRequest: (r: AccessRequest) => void
    isRequestPending: (assetId: string) => boolean
}
```

---

### 🟡 P1-1: `access-request-modal.tsx` — Mixed Concerns (SRP)

**File:** `components/domain/access-request-modal.tsx` — 237 lines  
**Violation:** Single Responsibility  

**Current state:** This component is responsible for:
1. **State machine** (step transitions: initial → chat → approved/rejected/escalated)
2. **LLM API call** (calling `evaluateAccessRequestAction`)
3. **Portal rendering** (createPortal to document.body)
4. **Chat UI** (message history, input, send button)
5. **Result display** (conditional rendering based on status)
6. **Router navigation** (onApprove → router.push)

**Note:** There's already a well-factored `AccessRequestWizard` in `components/domain/access-request/` with proper step extraction. **This file appears to be dead code** — the listing page's `AssetActions` uses it, but the detail page uses `AccessRequestWizard`.

**Refactoring plan:**
- Verify if `access-request-modal.tsx` is still referenced
- If so, migrate its callers to use `AccessRequestWizard`
- Delete the monolithic `access-request-modal.tsx`
- This is not a refactoring but a cleanup — removing dead/duplicate code

---

### 🟡 P1-2: `voltagent-config.ts` — Hardcoded Dependencies (DIP)

**File:** `lib/agents/voltagent-config.ts` — 123 lines  
**Violation:** Dependency Inversion  

**Current state:**
- `console.log()` statements execute **at import time** (side effects at module scope)
- Provider selection uses `if/else` chain with hardcoded provider names
- `getModel()` ignores the `modelTier` parameter entirely (always returns same model)
- Configuration values are hardcoded (`'https://clinivisa.com/v1'`, `'ollama'`)

**Why it matters:** Every agent test that imports any agent module triggers these console.logs. The configuration cannot be overridden for testing. Adding a new provider requires modifying this file (OCP violation).

**Refactoring plan:**

```typescript
// lib/agents/config/provider-registry.ts
interface LLMProviderConfig {
    name: string
    baseUrl: string
    apiKey?: string
    models: Record<'fast' | 'default' | 'reasoning', string>
}

// Strategy pattern for provider resolution
const PROVIDER_CONFIGS: Record<string, () => LLMProviderConfig> = {
    ollama: () => ({ ... }),
    moonshot: () => ({ ... }),
    google: () => ({ ... }),
}

export function resolveProvider(providerName?: string): LLMProviderConfig {
    const name = providerName ?? process.env.LLM_PROVIDER ?? 'ollama'
    const factory = PROVIDER_CONFIGS[name]
    if (!factory) throw new Error(`Unknown provider: ${name}`)
    return factory()
}

// No side effects at import time
// Logger injected, not hardcoded
```

---

### 🟡 P1-3: `auth-context.tsx` — Multiple Responsibilities (SRP)

**File:** `components/auth-context.tsx` — 97 lines  
**Violation:** Single Responsibility  

**Current state:** This context handles:
1. **Real authentication** (via `authClient.useSession()`)
2. **Demo role switching** (localStorage-based)
3. **Error fallback** ("fail open to Admin for Demo purposes")
4. **Server-side sign-in API calls** (inside `setRole`)
5. **Derived state computation** (currentRole, isAdmin, isBusinessUser)

**Refactoring plan:**
- Extract demo role state into `useDemoRole()` hook
- Extract derived state computation into a pure function `resolveRole()`
- Keep AuthProvider thin — composition only

---

### 🟢 P2-1: `product-card.tsx` — Baked-in Access Status (OCP)

**File:** `components/domain/product-card.tsx` — 123 lines  
**Violation:** Open/Closed  

**Current state:** Lines 92-122 contain a nested ternary chain:
```tsx
{product.accessStatus === "Granted" ? (
    <div>Granted</div>
) : product.accessStatus === "Requested" ? (
    <div>Requested</div>
) : (
    <Button>Request Access</Button>
)}
```

**Why it matters:** Adding a new status (e.g., "Expired", "Revoked") requires modifying the ProductCard component.

**Refactoring plan:** Extract to `AccessStatusBadge` component with a config map:
```typescript
const STATUS_CONFIG: Record<string, StatusConfig> = {
    Granted: { icon: CheckCircle2, color: "emerald", label: "Granted" },
    Requested: { icon: Clock, color: "amber", label: "Requested" },
    // Easy to add new statuses without modifying ProductCard
}
```

---

### 🟢 P2-2: Duplicate `AccessRequestModal` Files

**Files:**
- `components/domain/access-request-modal.tsx` (237 lines — monolithic)
- `components/domain/marketplace/access-request-modal.tsx` (115 lines — different impl)

**Two different files, same name, different implementations.** This causes confusion and potential import errors. One file is likely dead code.

**Refactoring plan:** Trace all imports, identify which is used, delete the other.

---

## Test Coverage Gaps

Current unit tests: **4 files, 14 tests**

| Module | Has Tests | Note |
|--------|-----------|------|
| `asset-actions.tsx` | ✅ | 3 tests |
| `sidebar-logic.ts` | ✅ | 4 tests |
| `use-chat.ts` | ✅ | Tests exist |
| `use-source-selection.ts` | ✅ | Tests exist |
| `marketplace-context.tsx` | ❌ | 219-line context with zero tests |
| `auth-context.tsx` | ❌ | Role switching logic untested |
| `voltagent-config.ts` | ❌ | Provider resolution untested |
| `access-request-modal.tsx` | ❌ | State machine untested |
| `sidebar-logic.ts` ↔ `sidebar.tsx` | ⚠️ | Logic extracted but nav data still in `sidebar.tsx` |
| Agent tools | ❌ | No mock data verification tests |

**Priority tests to add:**
1. `marketplace-context` — approve/reject/escalate state transitions
2. `auth-context` — role resolution logic (extracted as pure function)
3. `voltagent-config` — provider resolution (after refactor to pure function)

---

## Implementation Order

### Phase 1: Quick Wins (No API changes, pure refactoring)
1. **Delete duplicate `AccessRequestModal`** — trace imports, remove dead file
2. **Extract `useLocalStorageSync` hook** — de-dupe 6 useEffects in marketplace context
3. **Move navigation config to `sidebar-config.ts`** — data ≠ rendering
4. **Remove import-time `console.log` from `voltagent-config.ts`**

### Phase 2: Structural Refactoring 
5. **Split `platform-agents.ts`** into domain-separated modules (quality/policy/access)
6. **Split `marketplace-context.tsx`** into focused contexts (ISP)
7. **Extract `resolveRole()` pure function** from `auth-context.tsx`
8. **Extract `AccessStatusBadge` component** from `product-card.tsx`

### Phase 3: Test Hardening
9. Add unit tests for `marketplace-context` state transitions
10. Add unit tests for `resolveRole()` 
11. Add unit tests for provider resolution
12. Add unit tests for quality/policy/access tools (mock data correctness)

---

## Principles Checklist

| Principle | Grade | Notes |
|-----------|-------|-------|
| **SRP** | C+ | Several God files; good extraction in sidebar-logic |
| **OCP** | B- | Status rendering baked in; agent layer not extensible |
| **LSP** | A | Type guards well-implemented; BaseAsset/AssetDetails hierarchy |
| **ISP** | B | Good domain type split; context provides too much |
| **DIP** | C | Concrete deps throughout agent layer; no injection |
| **Clean Code** | B | Good naming; some long methods; nav data in wrong location |
| **Testability** | C+ | 4 unit test files; 22 E2E tests; gaps in state logic |
