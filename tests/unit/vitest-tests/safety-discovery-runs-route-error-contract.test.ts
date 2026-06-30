import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireRoleMock, getConfigOverviewMock, buildDiscoveryRunPlanMock } = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  getConfigOverviewMock: vi.fn(),
  buildDiscoveryRunPlanMock: vi.fn(),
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

vi.mock("@/lib/services/safety/discovery-intent-service", async () => {
  const actual = await vi.importActual<typeof import("@/lib/services/safety/discovery-intent-service")>(
    "@/lib/services/safety/discovery-intent-service"
  );
  return {
    ...actual,
    buildDiscoveryRunPlan: buildDiscoveryRunPlanMock,
  };
});

import { POST } from "@/app/api/safety/discovery-runs/route";

describe("POST /api/safety/discovery-runs error contract", () => {
  beforeEach(() => {
    requireRoleMock.mockReset();
    getConfigOverviewMock.mockReset();
    buildDiscoveryRunPlanMock.mockReset();
  });

  it("passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/discovery-runs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Request-ID": "safety-discovery-runs-unauth-1",
      },
      body: JSON.stringify({ query: "aspirin" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-discovery-runs-unauth-1");
  });

  it("returns 400 validation response with correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });

    const req = new NextRequest("http://localhost/api/safety/discovery-runs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Request-ID": "safety-discovery-runs-validate-1",
      },
      body: JSON.stringify({ query: "" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    expect(res.headers.get("X-Request-ID")).toBe("safety-discovery-runs-validate-1");
  });

  it("returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    getConfigOverviewMock.mockRejectedValueOnce(new Error("discovery config backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/discovery-runs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Request-ID": "safety-discovery-runs-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
      body: JSON.stringify({ query: "aspirin signal" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-discovery-runs-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-discovery-runs-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("returns run payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    getConfigOverviewMock.mockResolvedValueOnce({ products: [{ id: "p1", name: "Aspirin", status: "active" }] });
    buildDiscoveryRunPlanMock.mockReturnValueOnce({ runLabel: "Signals Agent", steps: [] });

    const req = new NextRequest("http://localhost/api/safety/discovery-runs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Request-ID": "safety-discovery-runs-ok-1",
      },
      body: JSON.stringify({ query: "aspirin signal" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-discovery-runs-ok-1");
    expect(await res.json()).toEqual({ run: { runLabel: "Signals Agent", steps: [] } });
    expect(buildDiscoveryRunPlanMock).toHaveBeenCalledWith("aspirin signal", [
      { id: "p1", name: "Aspirin", status: "active" },
    ]);
  });
});
