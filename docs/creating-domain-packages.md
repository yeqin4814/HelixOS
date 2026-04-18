# Creating Domain Packages — Developer Guide

This guide walks you through creating a new domain package for Helix OS.

## Prerequisites

- Familiarity with the Turborepo monorepo layout (`packages/`)
- Understanding of `ModuleManifest` from `@helix/plugins`

## Package Structure

Every domain package lives under `packages/domains/<name>/` and follows this structure:

```
packages/domains/<name>/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts          # Public API exports
│   └── manifest.ts       # ModuleManifest definition
└── __tests__/
    └── manifest.test.ts  # Manifest validation test
```

## Step 1: Create the Package

```bash
mkdir -p packages/domains/<name>/src packages/domains/<name>/__tests__
```

## Step 2: Write package.json

```json
{
  "name": "@helix/<name>",
  "version": "0.1.0",
  "private": true,
  "main": "src/index.ts",
  "types": "src/index.ts",
  "dependencies": {
    "@helix/plugins": "workspace:*"
  }
}
```

Key points:
- Use `workspace:*` for internal dependencies
- Keep `private: true` until ready to publish
- List only the dependencies your domain actually uses

## Step 3: Write the Manifest

Create `src/manifest.ts`:

```typescript
import type { ModuleManifest } from "@helix/plugins";

export const manifest: ModuleManifest = {
  name: "@helix/<name>",
  version: "0.1.0",
  description: "Short description of this domain",
  category: "domain",
  personas: ["cdo"],  // Which personas can access this module
  routes: {
    pages: ["app/(dashboard)/<name>"],
    api: ["app/api/<name>"],
  },
  navigation: {
    label: "My Domain",
    icon: "LayoutDashboard",
    href: "/<name>",
    group: "operations",
  },
  dependencies: {
    core: ["@helix/ui", "@helix/db", "@helix/auth"],
    optional: [],
  },
};
```

### Manifest Fields

| Field | Required | Description |
|---|---|---|
| `name` | Yes | Package name (`@helix/<name>`) |
| `version` | Yes | Semver version |
| `description` | Yes | Short description |
| `category` | Yes | `"core"` or `"domain"` |
| `personas` | Yes | Array of persona IDs that can access this module |
| `routes.pages` | Yes | Next.js page directories this module owns |
| `routes.api` | Yes | API route directories this module owns |
| `navigation` | Yes | Sidebar navigation entry |
| `dependencies.core` | Yes | Required `@helix/*` packages |
| `dependencies.optional` | No | Optional `@helix/*` packages |

### Available Personas

| ID | Role |
|---|---|
| `president` | Executive / CEO |
| `admin` | System administrator |
| `operations_lead` | Operations manager |
| `business_user` | Business analyst |
| `cdo` | Chief Data Officer |
| `scientist` | Research scientist |
| `medtech_user` | MedTech engineer |

## Step 4: Write the Test

Create `__tests__/manifest.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import { validateManifest } from "@helix/plugins";
import { manifest } from "../src/manifest";

describe("@helix/<name> manifest", () => {
  it("exports a valid manifest", () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("has the correct package name", () => {
    expect(manifest.name).toBe("@helix/<name>");
  });

  it("declares required core dependencies", () => {
    expect(manifest.dependencies.core).toContain("@helix/ui");
  });
});
```

## Step 5: Export from index.ts

```typescript
export { manifest } from "./manifest";
// Export any other public APIs your domain provides
```

## Step 6: Add Vitest Alias

In `vitest.config.mts`, add an alias for your package:

```typescript
"@helix/<name>": resolve(__dirname, "packages/domains/<name>/src/index.ts"),
```

## Step 7: Create Backward-Compatible Shims

If your domain was previously part of the monolith (files in `app/` or `lib/`), create shim files at the original locations that re-export from the package:

```typescript
// Original location, e.g. lib/<name>/some-module.ts
export * from "../../packages/domains/<name>/src/some-module";
```

This ensures existing imports continue working during migration.

## Step 8: Run Tests

```bash
npx vitest run packages/domains/<name>
```

## Adding to a Suite

To include your domain in a product suite, add it as a dependency in the suite's `package.json`:

```json
// packages/suites/data-office/package.json
{
  "dependencies": {
    "@helix/<name>": "workspace:*"
  }
}
```

And add the manifest to the suite's `modules` array.

## Adding to a Customer

Add the package name to the customer's `helix.manifest.json`:

```json
{
  "modules": ["@helix/<name>"]
}
```

The build pipeline will automatically include the module's routes, navigation, and dependencies.
