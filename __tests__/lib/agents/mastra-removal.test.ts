/**
 * Mastra Framework Removal — Issue 1+32
 *
 * Verifies that all Mastra code, dependencies, and references have been
 * cleanly removed from the codebase while LangGraph and VoltAgent remain intact.
 */
import { describe, it, expect } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";

const ROOT = path.resolve(__dirname, "../../..");

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Recursively collect files matching a predicate, skipping node_modules/.git */
function walkSync(dir: string, filter: (f: string) => boolean): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === ".next" || entry.name === ".worktrees") continue;
    if (entry.isDirectory()) {
      results.push(...walkSync(full, filter));
    } else if (filter(full)) {
      results.push(full);
    }
  }
  return results;
}

// ---------------------------------------------------------------------------
// 1. Mastra source files must not exist
// ---------------------------------------------------------------------------

describe("Mastra source files removed", () => {
  const mastraFiles = [
    "lib/agents/core/mastra-orchestrator.ts",
    "lib/agents/mastra-orchestrator.ts",
    "lib/agents/mastra-pilot/librarian-workflow.ts",
    "lib/agents/mastra-pilot/protocol-workflow.ts",
    "lib/agents/mastra-pilot/broker-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/registry-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/policy-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/reporting-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/trust-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/kpi-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/marketplace-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/protocol-engine-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/insights-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/semantic-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/evidence-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/team-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/access-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/jarvis-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/quality-workflow.ts",
    "lib/agents/mastra-pilot/orchestration/search-workflow.ts",
  ];

  for (const rel of mastraFiles) {
    it(`${rel} must not exist`, () => {
      expect(fs.existsSync(path.join(ROOT, rel))).toBe(false);
    });
  }

  it("mastra-pilot directory must not exist", () => {
    expect(fs.existsSync(path.join(ROOT, "lib/agents/mastra-pilot"))).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 2. No Mastra imports in source files
// ---------------------------------------------------------------------------

describe("No Mastra imports in source code", () => {
  const sourceFiles = walkSync(ROOT, (f) =>
    /\.(ts|tsx|js|jsx)$/.test(f) && !f.includes("__tests__")
  );

  it("no file imports from @mastra/core or mastra", () => {
    const importPattern = /from\s+['"]@?mastra/;
    const offenders: string[] = [];
    for (const f of sourceFiles) {
      const content = fs.readFileSync(f, "utf-8");
      if (importPattern.test(content)) {
        offenders.push(path.relative(ROOT, f));
      }
    }
    expect(offenders).toEqual([]);
  });

  it("no file imports from mastra-orchestrator or mastra-pilot paths", () => {
    const importPattern = /from\s+['"].*mastra-(orchestrator|pilot)/;
    const offenders: string[] = [];
    for (const f of sourceFiles) {
      const content = fs.readFileSync(f, "utf-8");
      if (importPattern.test(content)) {
        offenders.push(path.relative(ROOT, f));
      }
    }
    expect(offenders).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 3. package.json must not contain Mastra dependencies
// ---------------------------------------------------------------------------

describe("package.json cleaned", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf-8"));

  it("no @mastra/core in dependencies", () => {
    expect(pkg.dependencies?.["@mastra/core"]).toBeUndefined();
  });

  it("no mastra in dependencies", () => {
    expect(pkg.dependencies?.["mastra"]).toBeUndefined();
  });

  it("no @mastra/core in devDependencies", () => {
    expect(pkg.devDependencies?.["@mastra/core"]).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// 4. LangGraph and VoltAgent remain intact
// ---------------------------------------------------------------------------

describe("LangGraph and VoltAgent untouched", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf-8"));

  it("@langchain/langgraph still in dependencies", () => {
    expect(pkg.dependencies?.["@langchain/langgraph"]).toBeDefined();
  });

  it("@voltagent/core still in dependencies", () => {
    expect(pkg.dependencies?.["@voltagent/core"]).toBeDefined();
  });
});
