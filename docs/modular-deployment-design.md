# Modular Deployment Design — Monorepo with Domain Packages

> **Status: IMPLEMENTED** — All 36 tasks across 9 chunks complete. See `docs/superpowers/plans/2026-04-17-modular-deployment.md` for the implementation plan.

## Overview

Helix OS targets the top 200 life sciences companies globally. Each customer deploys on their own cloud (AWS/Azure/GCP) with only the modules they've licensed. This document defines the architecture for decomposing the current monolith into independently versioned domain packages, composed into per-customer Docker images.

**Architecture**: Turborepo monorepo → npm packages (private registry) → per-customer build manifests → per-customer Docker images

**Timeline**: 8-12 weeks (phased migration, no big-bang rewrite)

---

## 1. Package Structure

### 1.1 Package Taxonomy

```
packages/
├── core/                          # Shared infrastructure (always included)
│   ├── ui/                        # @helix/ui — design system, shadcn components
│   ├── auth/                      # @helix/auth — authentication, persona system
│   ├── db/                        # @helix/db — IDatabase, migrations, SQLite/Turso
│   ├── shell/                     # @helix/shell — sidebar, layout, navigation, command palette
│   ├── api/                       # @helix/api — response helpers, versioning, middleware
│   ├── agents/                    # @helix/agents — agent middleware, orchestration base
│   ├── resilience/                # @helix/resilience — circuit breaker, degraded mode
│   ├── events/                    # @helix/events — domain event bus
│   ├── tenant/                    # @helix/tenant — multi-tenant context
│   ├── export/                    # @helix/export — data export service
│   ├── plugins/                   # @helix/plugins — plugin registry
│   └── config/                    # @helix/config — shared tsconfig, eslint, tailwind
│
├── domains/                       # Licensed domain modules
│   ├── observability/             # @helix/observability
│   ├── quality/                   # @helix/quality
│   ├── policy/                    # @helix/policy (governance + policies)
│   ├── evidence-center/           # @helix/evidence-center
│   ├── research/                  # @helix/research (research-lab + research-notebook)
│   ├── marketplace/               # @helix/marketplace (marketplace + agentic-marketplace)
│   ├── omop/                      # @helix/omop (omop-conversion)
│   ├── contracts/                 # @helix/contracts
│   ├── lineage/                   # @helix/lineage
│   ├── triage/                    # @helix/triage (triage-hub)
│   ├── insights/                  # @helix/insights
│   ├── easl/                      # @helix/easl (easl-center)
│   ├── canvas/                    # @helix/canvas
│   ├── jarvis/                    # @helix/jarvis (3D visualization — three.js)
│   ├── ai-registry/               # @helix/ai-registry (ai-model-registry)
│   └── command-center/            # @helix/command-center (executive dashboard)
│
├── suites/                        # Pre-composed bundles (convenience)
│   ├── data-office/               # @helix/suite-data-office — admin + operations_lead modules
│   ├── research/                  # @helix/suite-research — scientist modules
│   └── business/                  # @helix/suite-business — business_user + medtech modules
│
└── tools/                         # Build/dev tooling
    ├── customer-builder/          # @helix/customer-builder — CLI to compose customer images
    └── module-validator/          # @helix/module-validator — validates module contracts
```

### 1.2 Domain-to-Package Mapping

Current `app/` routes → domain packages:

| Current Route(s) | Package | Deps (domain-specific) | Persona |
|-------------------|---------|----------------------|---------|
| `observability/`, `ai-observability/` | `@helix/observability` | `langfuse`, `langfuse-langchain` | operations_lead |
| `quality/` | `@helix/quality` | — | operations_lead |
| `policies/`, `governance/` | `@helix/policy` | — | admin, cdo |
| `evidence-center/` | `@helix/evidence-center` | `mammoth`, `docx`, `pptxgenjs` | cdo, scientist |
| `research-lab/`, `research-notebook/` | `@helix/research` | — | scientist |
| `marketplace/`, `agentic-marketplace/` | `@helix/marketplace` | — | business_user, scientist |
| `omop-conversion/` | `@helix/omop` | — | operations_lead, cdo |
| `contracts/` | `@helix/contracts` | — | admin |
| `lineage/` | `@helix/lineage` | `reactflow` | operations_lead |
| `triage-hub/` | `@helix/triage` | — | operations_lead |
| `insights/` | `@helix/insights` | `recharts` | business_user |
| `easl-center/` | `@helix/easl` | — | scientist |
| `canvas/` | `@helix/canvas` | `d3`, `force-graph`, `react-force-graph-2d` | cdo |
| `jarvis/` | `@helix/jarvis` | `three`, `@react-three/fiber`, `@react-three/drei` (~3MB) | president |
| `ai-model-registry/` | `@helix/ai-registry` | — | admin, cdo |
| `command-center/`, `(executive)/` | `@helix/command-center` | — | admin, president |
| `protocol-engine/` | `@helix/evidence-center` | (merged) | cdo |

### 1.3 Each Domain Package Structure

```
packages/domains/observability/
├── package.json                   # @helix/observability, version, peerDeps on @helix/core-*
├── tsconfig.json                  # extends @helix/config/tsconfig
├── src/
│   ├── index.ts                   # public API barrel
│   ├── module.ts                  # ModuleManifest (routes, nav items, persona requirements)
│   ├── pages/                     # Next.js page components (moved from app/)
│   ├── components/                # Domain components (moved from components/domain/operations/)
│   ├── actions/                   # Server actions
│   ├── agents/                    # Domain-specific agents
│   ├── lib/                       # Domain-specific utilities
│   └── api/                       # API route handlers
├── migrations/                    # Domain-specific DB migrations
└── __tests__/                     # Domain tests
```

### 1.4 Module Manifest Contract

Every domain package exports a `ModuleManifest`:

```typescript
// packages/domains/observability/src/module.ts
import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'observability',
  name: 'Observability Suite',
  version: '1.2.0',
  description: 'Data health monitoring and AI reasoning traces',
  
  // Navigation items this module contributes
  navigation: [
    {
      name: 'Observability',
      href: '/observability',
      icon: 'ActivitySquare',
      section: 'Workspace',
      personas: ['operations_lead', 'admin'],
    },
  ],
  
  // Routes this module registers
  routes: [
    { path: '/observability', page: () => import('./pages/observability-page') },
    { path: '/observability/nexus-benchmark', page: () => import('./pages/benchmark-page') },
  ],
  
  // API routes
  apiRoutes: [
    { path: '/api/observability/*', handler: () => import('./api/routes') },
  ],
  
  // Domain-specific DB migrations
  migrations: ['001_observability_metrics.sql', '002_trace_storage.sql'],
  
  // Required core packages
  requires: ['@helix/db', '@helix/auth', '@helix/agents'],
  
  // npm dependencies this module needs
  dependencies: {
    'langfuse': '^3.38.20',
    'langfuse-langchain': '^3.38.20',
  },
  
  // Personas that can access this module
  personas: ['operations_lead', 'admin'],
  
  // Events this module publishes/subscribes to
  events: {
    publishes: ['metric.threshold_breached', 'trace.completed'],
    subscribes: ['agent.error', 'connector.status_changed'],
  },
};
```

---

## 2. Customer Manifest & Build Pipeline

### 2.1 Customer Manifest

Each customer gets a `helix.manifest.json` in their config repo:

```json
{
  "$schema": "https://helix-os.dev/schemas/manifest.v1.json",
  "customer": {
    "id": "pharma-co-123",
    "name": "PharmaCo",
    "tier": "enterprise",
    "cloud": "aws",
    "region": "us-east-1"
  },
  "modules": [
    "@helix/observability@^1.2.0",
    "@helix/quality@^1.0.0",
    "@helix/policy@^2.1.0",
    "@helix/evidence-center@^1.5.0",
    "@helix/omop@^1.0.0",
    "@helix/contracts@^1.0.0",
    "@helix/lineage@^1.3.0"
  ],
  "suites": [],
  "personas": ["admin", "operations_lead", "cdo"],
  "branding": {
    "logoUrl": "/assets/pharmaco-logo.svg",
    "primaryColor": "#1a365d",
    "appName": "PharmaCo Data Platform"
  },
  "features": {
    "sso": { "provider": "okta", "domain": "pharmaco.okta.com" },
    "audit_log": true,
    "data_residency": "us"
  },
  "env": {
    "DATABASE_URL": "${TURSO_URL}",
    "DATABASE_AUTH_TOKEN": "${TURSO_TOKEN}"
  }
}
```

### 2.2 Build Pipeline

```
┌─────────────────────────────────────────────────────────────────┐
│                    CI/CD Pipeline (GitHub Actions)               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. PACKAGE BUILD (on push to monorepo)                        │
│     ┌──────────┐   ┌──────────┐   ┌──────────┐                │
│     │ @helix/  │   │ @helix/  │   │ @helix/  │   ...          │
│     │ observ.  │   │ quality  │   │ policy   │                │
│     └────┬─────┘   └────┬─────┘   └────┬─────┘                │
│          │              │              │                        │
│          ▼              ▼              ▼                        │
│     ┌─────────────────────────────────────┐                    │
│     │    Private npm Registry              │                    │
│     │    (GitHub Packages / Artifactory)   │                    │
│     └─────────────────────────────────────┘                    │
│                                                                 │
│  2. CUSTOMER BUILD (on push to customer config repo)           │
│     ┌──────────────┐                                           │
│     │ helix.       │                                           │
│     │ manifest.json│                                           │
│     └──────┬───────┘                                           │
│            ▼                                                    │
│     ┌──────────────────────────────────────┐                   │
│     │ @helix/customer-builder CLI          │                   │
│     │                                      │                   │
│     │ 1. Read manifest                     │                   │
│     │ 2. npm install only listed modules   │                   │
│     │ 3. Generate Next.js app shell:       │                   │
│     │    - app/layout.tsx (only needed      │                   │
│     │      providers)                      │                   │
│     │    - app/[domain]/page.tsx (from      │                   │
│     │      module manifests)               │                   │
│     │    - sidebar config (from module      │                   │
│     │      nav items)                      │                   │
│     │    - API routes (from module          │                   │
│     │      apiRoutes)                      │                   │
│     │ 4. Run migrations (merged from       │                   │
│     │    modules)                          │                   │
│     │ 5. next build                        │                   │
│     │ 6. Docker build (multi-stage)        │                   │
│     └──────────────────────────────────────┘                   │
│            ▼                                                    │
│     ┌──────────────────────────────────────┐                   │
│     │ ghcr.io/helix-os/pharmaco:1.2.0      │                   │
│     │ (contains ONLY licensed modules)     │                   │
│     └──────────────────────────────────────┘                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 2.3 customer-builder CLI

```bash
# Build a customer image locally
npx @helix/customer-builder build \
  --manifest ./customers/pharmaco/helix.manifest.json \
  --output ./dist/pharmaco \
  --tag ghcr.io/helix-os/pharmaco:1.2.0

# Validate a manifest
npx @helix/customer-builder validate \
  --manifest ./customers/pharmaco/helix.manifest.json

# Diff two manifests (for upgrade planning)
npx @helix/customer-builder diff \
  --from ./customers/pharmaco/helix.manifest.v1.json \
  --to ./customers/pharmaco/helix.manifest.v2.json
```

---

## 3. Per-Customer Git Repo Structure

```
helix-customers/                   # Private repo — GitOps
├── .github/
│   └── workflows/
│       └── build-customer.yml     # Triggered on manifest changes
├── customers/
│   ├── pharmaco/
│   │   ├── helix.manifest.json
│   │   ├── branding/
│   │   │   ├── logo.svg
│   │   │   └── theme.json
│   │   ├── infra/                 # Terraform/Pulumi for their cloud
│   │   │   ├── main.tf
│   │   │   └── variables.tf
│   │   └── .env.encrypted         # sops-encrypted env vars
│   ├── biotech-inc/
│   │   ├── helix.manifest.json
│   │   └── ...
│   └── meddevice-corp/
│       ├── helix.manifest.json
│       └── ...
├── templates/
│   ├── aws/                       # Terraform templates per cloud
│   ├── azure/
│   └── gcp/
└── scripts/
    ├── onboard-customer.sh        # Scaffold new customer dir
    └── rotate-secrets.sh
```

### 3.1 Customer Onboarding Flow

```
1. Sales closes deal → Customer Success creates manifest
2. `./scripts/onboard-customer.sh --name "NewPharma" --tier enterprise --cloud aws`
   → Scaffolds customer dir with manifest template
   → Copies cloud-specific infra templates
3. CS fills in modules, personas, branding
4. PR review → merge → CI builds image → pushes to registry
5. Customer deploys from registry on their cloud
```

### 3.2 At Scale (200 customers)

- **Matrix CI**: GitHub Actions matrix strategy builds changed customers only
- **Manifest validation**: Pre-merge check ensures all module versions exist in registry
- **Drift detection**: Nightly job compares deployed versions vs latest available
- **Upgrade waves**: Tag customers by tier/risk, roll upgrades in waves

---

## 4. Independent Versioning & Release Strategy

### 4.1 Package Versioning

Each domain package follows semver independently:

```
@helix/observability  1.2.0 → 1.2.1 (patch: bug fix)
@helix/quality        1.0.0 → 1.0.0 (unchanged)
@helix/policy         2.1.0 → 3.0.0 (major: breaking API change)
```

**Core packages** (`@helix/db`, `@helix/auth`, etc.) are peer dependencies of domain packages. A major bump to a core package requires all domain packages to publish compatible versions.

### 4.2 Compatibility Matrix

```json
// packages/tools/module-validator/compatibility.json
{
  "matrix": {
    "@helix/db@2.x": {
      "compatible": ["@helix/observability@^1.2.0", "@helix/quality@^1.0.0"],
      "incompatible": ["@helix/observability@<1.2.0"]
    }
  }
}
```

The `customer-builder` validates this matrix before building.

### 4.3 Release Process

```
1. Developer merges PR to domain package
2. Changesets CLI bumps version based on PR labels (patch/minor/major)
3. CI publishes new version to private npm registry
4. Downstream: customer repos with `^` ranges auto-pick up patches/minors
5. Major bumps require explicit manifest update per customer
```

### 4.4 Turborepo Configuration

```json
// turbo.json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "test": {
      "dependsOn": ["^build"]
    },
    "lint": {},
    "typecheck": {
      "dependsOn": ["^build"]
    }
  }
}
```

---

## 5. Shell Composition (Dynamic Sidebar & Layout)

### 5.1 Problem

Currently `app/layout.tsx` hardcodes domain-specific providers and `sidebar-config.ts` hardcodes 25+ nav items. In the modular architecture, the shell must compose dynamically from installed modules.

### 5.2 Solution: Module Registry at Build Time

```typescript
// Generated by customer-builder from manifest + module manifests
// packages/core/shell/src/generated/module-registry.ts

import type { ModuleManifest } from '@helix/plugins';

// These imports are generated based on the customer manifest
import { manifest as observability } from '@helix/observability';
import { manifest as quality } from '@helix/quality';
import { manifest as policy } from '@helix/policy';

export const installedModules: ModuleManifest[] = [
  observability,
  quality,
  policy,
];
```

```typescript
// packages/core/shell/src/sidebar.tsx
import { installedModules } from './generated/module-registry';
import { filterByPersona } from '@helix/auth';

export function Sidebar({ currentPersona }: { currentPersona: Persona }) {
  const navItems = installedModules
    .flatMap(m => m.navigation)
    .filter(item => filterByPersona(item.personas, currentPersona))
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  return <nav>{navItems.map(item => <NavLink key={item.href} {...item} />)}</nav>;
}
```

### 5.3 Route Generation

The `customer-builder` generates the Next.js `app/` directory from module route registrations:

```typescript
// customer-builder: generateRoutes()
for (const mod of manifest.modules) {
  const pkg = require(mod);
  for (const route of pkg.manifest.routes) {
    // Generate: app/[route.path]/page.tsx
    // That re-exports the page component from the package
    writeFile(
      `app${route.path}/page.tsx`,
      `export { default } from '${mod}/pages/${route.page}';`
    );
  }
}
```

---

## 6. Dependency Isolation

### 6.1 Heavy Dependencies by Module

| Package | Heavy Dep | Size | Modules Using It |
|---------|-----------|------|-----------------|
| `@helix/jarvis` | `three`, `@react-three/*` | ~3MB | jarvis only |
| `@helix/canvas` | `d3`, `force-graph` | ~500KB | canvas only |
| `@helix/lineage` | `reactflow` | ~300KB | lineage only |
| `@helix/evidence-center` | `mammoth`, `docx`, `pptxgenjs` | ~1MB | evidence-center only |
| `@helix/observability` | `langfuse`, `langfuse-langchain` | ~200KB | observability only |
| `@helix/agents` (core) | `@langchain/*`, `@voltagent/*` | ~2MB | all agent-using modules |

**Benefit**: A customer who doesn't license `@helix/jarvis` saves 3MB+ from their image. A customer who doesn't use any AI features can skip `@helix/agents` entirely.

### 6.2 Shared Dependencies (always included)

`react`, `next`, `tailwindcss`, `zod`, `zustand`, `lucide-react`, `framer-motion`, `radix-ui` — these stay in `@helix/ui` and `@helix/shell`.

---

## 7. Migration Plan

### Phase 1: Monorepo Scaffolding (Week 1-2)

- [ ] Initialize Turborepo workspace
- [ ] Create `packages/core/` structure, move shared `lib/` code
- [ ] Set up private npm registry (GitHub Packages)
- [ ] Create `@helix/config` with shared tsconfig, eslint, tailwind
- [ ] Create `@helix/ui` from `components/ui/`
- [ ] Create `@helix/db` from `lib/db/`
- [ ] Create `@helix/auth` from `lib/auth.ts`, `components/auth-context.tsx`
- [ ] Create `@helix/shell` from `components/shell/`
- [ ] All tests pass via turborepo

### Phase 2: Extract Domain Packages — Batch 1 (Week 3-4)

Start with lowest-coupling domains:
- [ ] `@helix/jarvis` (zero cross-domain imports, isolated three.js)
- [ ] `@helix/canvas` (isolated d3)
- [ ] `@helix/lineage` (isolated reactflow)
- [ ] `@helix/contracts` (minimal deps)
- [ ] `@helix/insights` (minimal deps)

### Phase 3: Extract Domain Packages — Batch 2 (Week 5-6)

Medium-coupling domains:
- [ ] `@helix/observability` (depends on agents core)
- [ ] `@helix/quality` (minimal deps)
- [ ] `@helix/triage` (minimal deps)
- [ ] `@helix/marketplace` (merge marketplace + agentic-marketplace)
- [ ] `@helix/easl` (minimal deps)

### Phase 4: Extract Domain Packages — Batch 3 (Week 7-8)

Higher-coupling domains:
- [ ] `@helix/policy` (merge governance + policies)
- [ ] `@helix/evidence-center` (merge protocol-engine, has prophesy-mapping cross-dep)
- [ ] `@helix/research` (merge research-lab + research-notebook)
- [ ] `@helix/omop` (fix prophesy-mapping cross-dep — move to @helix/omop, consumers import)
- [ ] `@helix/command-center` (merge command-center + executive)
- [ ] `@helix/ai-registry`

### Phase 5: Build Pipeline & Customer Tooling (Week 9-10)

- [ ] Build `@helix/customer-builder` CLI
- [ ] Build `@helix/module-validator`
- [ ] Create customer repo template
- [ ] Build first customer image (internal dogfood — Helix OS itself)
- [ ] CI/CD pipeline for package publishing
- [ ] CI/CD pipeline for customer builds

### Phase 6: Suite Packages & Polish (Week 11-12)

- [ ] Create `@helix/suite-data-office`, `@helix/suite-research`, `@helix/suite-business`
- [ ] Onboarding scripts
- [ ] Documentation for customer success team
- [ ] Compatibility matrix tooling
- [ ] Drift detection nightly job
- [ ] Load test: build 10 customer images in parallel

---

## 8. Risk Mitigations

| Risk | Mitigation |
|------|-----------|
| Circular deps between domains | Moved shared code to core; `prophesy-mapping` moves to `@helix/omop` |
| Breaking changes cascade | Peer deps + compatibility matrix + CI validation |
| Build time for 200 customers | Matrix CI + incremental builds (only rebuild changed manifests) |
| Secret sprawl | sops-encrypted `.env` per customer, rotated via script |
| Module interdependency via events | Event contracts in manifests, validated at build time |
| Core package breaking change | Canary releases, staged rollout, customer tiers |
| Developer experience | `turbo dev` runs full local stack; `--filter=@helix/observability` for focused work |

---

## 9. Success Metrics

| Metric | Target |
|--------|--------|
| Customer onboarding time | < 30 minutes from manifest to deployed image |
| Per-customer image size | 50-70% smaller than full monolith image |
| Package build time (single) | < 2 minutes |
| Customer image build time | < 10 minutes |
| Parallel customer builds | 20+ concurrent in CI |
| Module extraction velocity | 3-4 packages per week |
| Zero-downtime upgrades | Rolling deployments via customer cloud |
