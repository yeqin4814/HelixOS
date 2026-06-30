import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireRoleMock, getOperationalDiagnosticsMock } = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  getOperationalDiagnosticsMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
  return {
    ...actual,
    requireRole: requireRoleMock,
  };
});

vi.mock("@/lib/services/safety/config-service", async () => {
  const actual = await vi.importActual<typeof import("@/lib/services/safety/config-service")>(
    "@/lib/services/safety/config-service"
  );
  return {
    ...actual,
    safetyConfigService: {
      ...actual.safetyConfigService,
      getOperationalDiagnostics: getOperationalDiagnosticsMock,
    },
  };
});

import { GET } from "@/app/api/safety/diagnostics/route";

describe("GET /api/safety/diagnostics error contract", () => {
  beforeEach(() => {
    requireRoleMock.mockReset();
    getOperationalDiagnosticsMock.mockReset();
  });

  it("passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/diagnostics", {
      headers: { "X-Request-ID": "safety-diagnostics-unauth-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-diagnostics-unauth-1");
  });

  it("returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    getOperationalDiagnosticsMock.mockRejectedValueOnce(new Error("diagnostics backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/diagnostics", {
      headers: {
        "X-Request-ID": "safety-diagnostics-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-diagnostics-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-diagnostics-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("returns diagnostics payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    getOperationalDiagnosticsMock.mockResolvedValueOnce({
      failedImports: [],
      extractionFailures: [],
      citationGaps: [],
    });

    const req = new NextRequest("http://localhost/api/safety/diagnostics", {
      headers: { "X-Request-ID": "safety-diagnostics-ok-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-diagnostics-ok-1");
    expect(await res.json()).toEqual({
      failedImports: [],
      extractionFailures: [],
      citationGaps: [],
    });
  });
});
