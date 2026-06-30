import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireRoleMock, getConfigOverviewMock } = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  getConfigOverviewMock: vi.fn(),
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
      getConfigOverview: getConfigOverviewMock,
    },
  };
});

import { GET } from "@/app/api/safety/faers-query/route";

describe("GET /api/safety/faers-query error contract", () => {
  beforeEach(() => {
    requireRoleMock.mockReset();
    getConfigOverviewMock.mockReset();
  });

  it("passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/faers-query?productId=p1", {
      headers: { "X-Request-ID": "safety-faers-query-unauth-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-faers-query-unauth-1");
  });

  it("returns 400 validation response with correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_admin" } });

    const req = new NextRequest("http://localhost/api/safety/faers-query", {
      headers: { "X-Request-ID": "safety-faers-query-invalid-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(400);
    expect(res.headers.get("X-Request-ID")).toBe("safety-faers-query-invalid-1");
    expect(await res.json()).toEqual({ error: "productId is required" });
  });

  it("preserves 404 not-found mapping and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_admin" } });
    getConfigOverviewMock.mockResolvedValue({ products: [], events: [], rules: [] });

    const req = new NextRequest("http://localhost/api/safety/faers-query?productId=missing", {
      headers: { "X-Request-ID": "safety-faers-query-notfound-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(404);
    expect(res.headers.get("X-Request-ID")).toBe("safety-faers-query-notfound-1");
    expect(await res.json()).toEqual({ error: "Product missing not found in monitored products" });
  });

  it("returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_admin" } });
    getConfigOverviewMock.mockRejectedValueOnce(new Error("config backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/faers-query?productId=p1", {
      headers: {
        "X-Request-ID": "safety-faers-query-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-faers-query-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-faers-query-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("returns configured empty-result payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_admin" } });
    getConfigOverviewMock.mockResolvedValue({
      products: [{ id: "p1", name: "Aspirin", activeIngredient: "Aspirin", status: "active" }],
      events: [],
      rules: [],
    });

    const req = new NextRequest("http://localhost/api/safety/faers-query?productId=p1", {
      headers: { "X-Request-ID": "safety-faers-query-ok-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-faers-query-ok-1");
    expect(await res.json()).toEqual({
      rows: [],
      productName: "Aspirin",
      scannedEventCount: 0,
      matchedEventCount: 0,
      warning: "No active monitored events configured. Add Safety events before running a FAERS scan.",
    });
  });
});
