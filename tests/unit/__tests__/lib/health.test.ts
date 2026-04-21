import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { HealthResult } from "@/lib/health";

// Mock db module
vi.mock("@/lib/db", () => ({
  db: {
    query: vi.fn(),
  },
}));

// Mock global fetch for pubmed check
const fetchSpy = vi.fn();
vi.stubGlobal("fetch", fetchSpy);

import { checkHealth, _resetCache } from "@/lib/health";
import { db } from "@/lib/db";

const mockedQuery = vi.mocked(db.query);

describe("checkHealth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    _resetCache();
    mockedQuery.mockResolvedValue([{ 1: 1 }]);
    fetchSpy.mockResolvedValue({ ok: true });
    // Set env for LLM check
    process.env.OPENAI_API_KEY = "sk-test-key";
  });

  afterEach(() => {
    delete process.env.OPENAI_API_KEY;
  });

  it("returns healthy when all checks pass", async () => {
    const result = await checkHealth(true);
    expect(result.status).toBe("healthy");
    expect(result.checks.database.status).toBe("ok");
    expect(result.checks.llm.status).toBe("ok");
    expect(result.checks.pubmed.status).toBe("ok");
  });

  it("returns unhealthy when database is down", async () => {
    mockedQuery.mockRejectedValue(new Error("ECONNREFUSED"));
    const result = await checkHealth();
    expect(result.status).toBe("unhealthy");
    expect(result.checks.database.status).toBe("error");
  });

  it("returns degraded when optional service fails", async () => {
    fetchSpy.mockRejectedValue(new Error("timeout"));
    const result = await checkHealth(true);
    expect(result.status).toBe("degraded");
    expect(result.checks.database.status).toBe("ok");
    expect(result.checks.pubmed.status).toBe("error");
  });

  it("shallow check only pings database", async () => {
    const result = await checkHealth(false);
    expect(result.checks).toHaveProperty("database");
    expect(result.checks).not.toHaveProperty("llm");
    expect(result.checks).not.toHaveProperty("pubmed");
  });

  it("deep check includes all subsystems", async () => {
    const result = await checkHealth(true);
    expect(result.checks).toHaveProperty("database");
    expect(result.checks).toHaveProperty("llm");
    expect(result.checks).toHaveProperty("pubmed");
  });

  it("includes version from package.json", async () => {
    const result = await checkHealth();
    expect(result.version).toBe("1.0.7");
  });

  it("includes latency for database check", async () => {
    const result = await checkHealth();
    expect(result.checks.database.latencyMs).toBeTypeOf("number");
    expect(result.checks.database.latencyMs).toBeGreaterThanOrEqual(0);
  });

  it("returns uptime as a positive number", async () => {
    const result = await checkHealth();
    expect(result.uptime).toBeTypeOf("number");
    expect(result.uptime).toBeGreaterThanOrEqual(0);
  });
});
