import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

const ROOT = join(__dirname, "../..");

// Env vars extracted from lib/env.ts
const REQUIRED_ENV_VARS = [
  "BETTER_AUTH_SECRET",
  "TURSO_DATABASE_URL",
  "TURSO_AUTH_TOKEN",
  "OPENAI_API_KEY",
  "NEXUS_BASE_URL",
  "DOCLING_API_URL",
];

describe("docs/deployment.md", () => {
  let content: string;

  beforeAll(() => {
    const path = join(ROOT, "docs/deployment.md");
    expect(existsSync(path)).toBe(true);
    content = readFileSync(path, "utf-8");
  });

  it.each([
    "Prerequisites",
    "Environment Variables",
    "Local Setup",
    "Production Deployment",
    "Docker",
    "Turso",
  ])("contains section: %s", (section) => {
    expect(content.toLowerCase()).toContain(section.toLowerCase());
  });

  it.each(REQUIRED_ENV_VARS)("documents env var: %s", (envVar) => {
    expect(content).toContain(envVar);
  });
});

describe("docs/runbook.md", () => {
  let content: string;

  beforeAll(() => {
    const path = join(ROOT, "docs/runbook.md");
    expect(existsSync(path)).toBe(true);
    content = readFileSync(path, "utf-8");
  });

  it.each([
    "Health Checks",
    "Common Issues",
    "Recovery Procedures",
    "Monitoring",
    "Backup",
  ])("contains section: %s", (section) => {
    expect(content.toLowerCase()).toContain(section.toLowerCase());
  });
});
