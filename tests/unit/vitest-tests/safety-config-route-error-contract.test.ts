import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const {
  requireRoleMock,
  getConfigOverviewMock,
  createMonitoredProductMock,
  recordConfigChangeActionMock,
} = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  getConfigOverviewMock: vi.fn(),
  createMonitoredProductMock: vi.fn(),
  recordConfigChangeActionMock: vi.fn(),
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
      createMonitoredProduct: createMonitoredProductMock,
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
      recordConfigChangeAction: recordConfigChangeActionMock,
    },
  };
});

import { GET, POST } from "@/app/api/safety/config/route";

describe("/api/safety/config route error contract", () => {
  beforeEach(() => {
    requireRoleMock.mockReset();
    getConfigOverviewMock.mockReset();
    createMonitoredProductMock.mockReset();
    recordConfigChangeActionMock.mockReset();
  });

  it("GET passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/config", {
      headers: { "X-Request-ID": "safety-config-list-unauth-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-config-list-unauth-1");
  });

  it("GET returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_read_only" } });
    getConfigOverviewMock.mockRejectedValueOnce(new Error("config store unavailable"));

    const req = new NextRequest("http://localhost/api/safety/config", {
      headers: {
        "X-Request-ID": "safety-config-list-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-config-list-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-config-list-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("POST returns 400 validation response with correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_admin" } });

    const req = new NextRequest("http://localhost/api/safety/config", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Request-ID": "safety-config-validate-1",
      },
      body: JSON.stringify({ kind: "product" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    expect(res.headers.get("X-Request-ID")).toBe("safety-config-validate-1");
  });

  it("POST returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_admin" } });
    createMonitoredProductMock.mockRejectedValueOnce(new Error("config write unavailable"));

    const req = new NextRequest("http://localhost/api/safety/config", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Request-ID": "safety-config-create-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
      body: JSON.stringify({
        kind: "product",
        name: "Aspirin",
        activeIngredient: "Acetylsalicylic acid",
        status: "active",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-config-create-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-config-create-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("POST returns created product and writes audit entry on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_admin" } });
    createMonitoredProductMock.mockResolvedValueOnce({ id: "prod-1", name: "Aspirin" });
    recordConfigChangeActionMock.mockResolvedValueOnce({ id: "audit-1" });

    const req = new NextRequest("http://localhost/api/safety/config", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Request-ID": "safety-config-create-ok-1",
      },
      body: JSON.stringify({
        kind: "product",
        name: "Aspirin",
        activeIngredient: "Acetylsalicylic acid",
        status: "active",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    expect(res.headers.get("X-Request-ID")).toBe("safety-config-create-ok-1");
    expect(await res.json()).toEqual({ product: { id: "prod-1", name: "Aspirin" } });

    expect(createMonitoredProductMock).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: "product",
        name: "Aspirin",
      })
    );
    expect(recordConfigChangeActionMock).toHaveBeenCalledWith(
      expect.objectContaining({
        actor: "u-1",
        changeType: "product_created",
        targetId: "prod-1",
      })
    );
  });
});
