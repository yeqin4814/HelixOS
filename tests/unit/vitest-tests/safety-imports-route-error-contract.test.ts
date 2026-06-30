import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireRoleMock, listImportManifestsMock, executeFaersImportMock, recordImportActionMock } = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  listImportManifestsMock: vi.fn(),
  executeFaersImportMock: vi.fn(),
  recordImportActionMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
  return {
    ...actual,
    requireRole: requireRoleMock,
  };
});

vi.mock("@/lib/services/safety/import-service", async () => {
  const actual = await vi.importActual<typeof import("@/lib/services/safety/import-service")>(
    "@/lib/services/safety/import-service"
  );
  return {
    ...actual,
    safetyImportService: {
      ...actual.safetyImportService,
      listImportManifests: listImportManifestsMock,
      executeFaersImport: executeFaersImportMock,
    },
  };
});

vi.mock("@/lib/services/safety/audit-service", async () => {
  const actual = await vi.importActual<typeof import("@/lib/services/safety/audit-service")>(
    "@/lib/services/safety/audit-service"
  );
  return {
    ...actual,
    safetyAuditService: {
      ...actual.safetyAuditService,
      recordImportAction: recordImportActionMock,
    },
  };
});

import { GET, POST } from "@/app/api/safety/imports/route";

const VALID_IMPORT_PAYLOAD = {
  trigger: "manual",
  sourceVersion: "faers-2026-w26",
  completedAt: "2026-06-28T00:00:00.000Z",
  importWindow: {
    start: "2026-06-21T00:00:00.000Z",
    end: "2026-06-28T00:00:00.000Z",
  },
  rows: [
    {
      productId: "prod-1",
      eventId: "evt-1",
      faersCount: 7,
      confidence: 0.8,
    },
  ],
};

describe("/api/safety/imports route error contract", () => {
  beforeEach(() => {
    requireRoleMock.mockReset();
    listImportManifestsMock.mockReset();
    executeFaersImportMock.mockReset();
    recordImportActionMock.mockReset();
  });

  it("GET passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/imports", {
      headers: { "X-Request-ID": "safety-imports-list-unauth-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-imports-list-unauth-1");
  });

  it("GET returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_read_only" } });
    listImportManifestsMock.mockRejectedValueOnce(new Error("imports store unavailable"));

    const req = new NextRequest("http://localhost/api/safety/imports", {
      headers: {
        "X-Request-ID": "safety-imports-list-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-imports-list-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-imports-list-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("GET returns imports payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_read_only" } });
    listImportManifestsMock.mockResolvedValueOnce([{ importId: "imp-1" }]);

    const req = new NextRequest("http://localhost/api/safety/imports", {
      headers: { "X-Request-ID": "safety-imports-list-ok-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-imports-list-ok-1");
    expect(await res.json()).toEqual({ imports: [{ importId: "imp-1" }] });
  });

  it("POST returns 400 validation response with correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_admin" } });

    const req = new NextRequest("http://localhost/api/safety/imports", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Request-ID": "safety-imports-validate-1",
      },
      body: JSON.stringify({ trigger: "manual" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    expect(res.headers.get("X-Request-ID")).toBe("safety-imports-validate-1");
  });

  it("POST preserves 409 conflict mapping and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_admin" } });
    executeFaersImportMock.mockRejectedValueOnce(new Error("Source version was recently imported"));

    const req = new NextRequest("http://localhost/api/safety/imports", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Request-ID": "safety-imports-conflict-1",
      },
      body: JSON.stringify(VALID_IMPORT_PAYLOAD),
    });

    const res = await POST(req);
    expect(res.status).toBe(409);
    expect(res.headers.get("X-Request-ID")).toBe("safety-imports-conflict-1");
    expect(await res.json()).toEqual({ error: "Source version was recently imported" });
  });

  it("POST returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_admin" } });
    executeFaersImportMock.mockRejectedValueOnce(new Error("import backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/imports", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Request-ID": "safety-imports-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
      body: JSON.stringify(VALID_IMPORT_PAYLOAD),
    });

    const res = await POST(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-imports-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-imports-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("POST returns import summary payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_admin" } });
    executeFaersImportMock.mockResolvedValueOnce({
      import: {
        importId: "imp-1",
        sourceVersionId: "src-1",
        sourceType: "faers",
        sourceVersion: "faers-2026-w26",
      },
      summary: {
        totalRows: 1,
        createdSignals: 1,
        updatedSignals: 0,
      },
    });
    recordImportActionMock.mockResolvedValueOnce({ id: "audit-1" });

    const req = new NextRequest("http://localhost/api/safety/imports", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Request-ID": "safety-imports-ok-1",
      },
      body: JSON.stringify(VALID_IMPORT_PAYLOAD),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    expect(res.headers.get("X-Request-ID")).toBe("safety-imports-ok-1");

    expect(await res.json()).toEqual({
      import: {
        importId: "imp-1",
        sourceVersionId: "src-1",
        sourceType: "faers",
        sourceVersion: "faers-2026-w26",
      },
      summary: {
        totalRows: 1,
        createdSignals: 1,
        updatedSignals: 0,
      },
      auditEvent: { id: "audit-1" },
    });

    expect(executeFaersImportMock).toHaveBeenCalledWith(
      expect.objectContaining({
        trigger: "manual",
        sourceVersion: "faers-2026-w26",
        importedByUser: "u-1",
      })
    );
    expect(recordImportActionMock).toHaveBeenCalled();
  });
});
