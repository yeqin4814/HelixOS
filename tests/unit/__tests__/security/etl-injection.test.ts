import { describe, it, expect, vi, beforeEach } from "vitest";

// ── Mocks ──────────────────────────────────────────────────────────

const mockRequireAuthenticated = vi.fn();
vi.mock("@/lib/api/route-security", () => ({
  requireAuthenticated: (...args: any[]) => mockRequireAuthenticated(...args),
}));

// Mock omopAdapter to avoid real DB calls in route tests
vi.mock("@/lib/adapters/omopConverter", () => ({
  omopAdapter: {
    getStagingSchemaDetails: vi.fn().mockResolvedValue({ columns: [] }),
    listStagingTables: vi.fn().mockResolvedValue([]),
    profileSourceTable: vi.fn().mockResolvedValue({}),
    mapSourceValueToStandardConcept: vi.fn().mockResolvedValue({}),
    generateGoldTransformations: vi.fn().mockResolvedValue({}),
    generateMultiSourceTransformations: vi.fn().mockResolvedValue({}),
    getQASamples: vi.fn().mockResolvedValue([]),
    uploadStagingData: vi.fn().mockResolvedValue(undefined),
    executeGoldTransformations: vi.fn().mockResolvedValue({}),
    executeMultiSourceTransformations: vi.fn().mockResolvedValue({}),
    saveSchemaMapping: vi.fn().mockResolvedValue(undefined),
    approveAndCommitMapping: vi.fn().mockResolvedValue(undefined),
  },
}));

vi.mock("@/lib/adapters/athena", () => ({
  athenaAdapter: {},
}));

// ── Tests: sanitizeIdentifier ──────────────────────────────────────

describe("sanitizeIdentifier", () => {
  let sanitizeIdentifier: (name: string, type: "table" | "column") => string;

  beforeEach(async () => {
    const mod = await import("@/lib/etl/sql-safety");
    sanitizeIdentifier = mod.sanitizeIdentifier;
  });

  it("rejects SQL injection in table names", () => {
    expect(() => sanitizeIdentifier("users; DROP TABLE users--", "table")).toThrow(
      /not a valid OMOP/i
    );
  });

  it("rejects special characters in identifiers", () => {
    expect(() => sanitizeIdentifier('table"name', "table")).toThrow(/not a valid OMOP/i);
    expect(() => sanitizeIdentifier("table'name", "table")).toThrow(/not a valid OMOP/i);
    expect(() => sanitizeIdentifier("table name", "table")).toThrow(/not a valid OMOP/i);
    expect(() => sanitizeIdentifier("table;name", "table")).toThrow(/not a valid OMOP/i);
  });

  it("accepts valid OMOP table names", () => {
    const result1 = sanitizeIdentifier("person", "table");
    expect(result1).toBe('"person"');

    const result2 = sanitizeIdentifier("observation", "table");
    expect(result2).toBe('"observation"');

    const result3 = sanitizeIdentifier("condition_occurrence", "table");
    expect(result3).toBe('"condition_occurrence"');
  });

  it("accepts omop_ prefixed valid table names", () => {
    const result = sanitizeIdentifier("omop_person", "table");
    expect(result).toBe('"omop_person"');
  });

  it("rejects unknown table names", () => {
    expect(() => sanitizeIdentifier("secret_admin_table", "table")).toThrow(
      /not a valid OMOP/i
    );
  });

  it("accepts valid OMOP column names", () => {
    const result = sanitizeIdentifier("person_id", "column");
    expect(result).toBe('"person_id"');
  });

  it("rejects SQL injection in column names", () => {
    expect(() => sanitizeIdentifier("col; DROP TABLE--", "column")).toThrow(
      /not a valid OMOP/i
    );
  });
});

// ── Tests: OMOP route auth ─────────────────────────────────────────

describe("OMOP route rejects unauthenticated requests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET returns 401 without authentication", async () => {
    const { NextResponse } = await import("next/server");
    mockRequireAuthenticated.mockResolvedValue({
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    });

    const { GET } = await import("@/app/api/omop/route");
    const req = new Request("http://localhost/api/omop?action=list");
    const res = await GET(req as any);

    expect(res.status).toBe(401);
  });

  it("POST returns 401 without authentication", async () => {
    const { NextResponse } = await import("next/server");
    mockRequireAuthenticated.mockResolvedValue({
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    });

    const { POST } = await import("@/app/api/omop/route");
    const req = new Request("http://localhost/api/omop", {
      method: "POST",
      body: JSON.stringify({ action: "execute", tableName: "person" }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await POST(req as any);

    expect(res.status).toBe(401);
  });
});
