import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireRoleMock, getConfigOverviewMock, inferDiscoveryIntentMock } = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  getConfigOverviewMock: vi.fn(),
  inferDiscoveryIntentMock: vi.fn(),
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
    inferDiscoveryIntent: inferDiscoveryIntentMock,
  };
});

import { GET } from "@/app/api/safety/discovery-intent/route";

describe("GET /api/safety/discovery-intent error contract", () => {
  beforeEach(() => {
    requireRoleMock.mockReset();
    getConfigOverviewMock.mockReset();
    inferDiscoveryIntentMock.mockReset();
  });

  it("passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/discovery-intent?q=aspirin", {
      headers: { "X-Request-ID": "safety-discovery-intent-unauth-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-discovery-intent-unauth-1");
  });

  it("returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_read_only" } });
    getConfigOverviewMock.mockRejectedValueOnce(new Error("config backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/discovery-intent?q=aspirin", {
      headers: {
        "X-Request-ID": "safety-discovery-intent-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-discovery-intent-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-discovery-intent-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("returns discovery intent payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_read_only" } });
    getConfigOverviewMock.mockResolvedValueOnce({
      products: [{ id: "p1", name: "Aspirin", status: "active" }],
    });
    inferDiscoveryIntentMock.mockReturnValueOnce({
      summary: "Signal surveillance across Aspirin.",
      analyticalMethod: "signal-surveillance",
      sources: ["faers", "literature"],
      targetProducts: [{ id: "p1", name: "Aspirin", status: "active" }],
      suggestedPrompts: ["Scan aspirin"],
      suggestedIntents: [{ title: "Scan", subtitle: "Signals" }],
      confidence: "high",
    });

    const req = new NextRequest("http://localhost/api/safety/discovery-intent?q=%20aspirin%20", {
      headers: { "X-Request-ID": "safety-discovery-intent-ok-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-discovery-intent-ok-1");
    expect(await res.json()).toEqual({
      query: "aspirin",
      intent: {
        summary: "Signal surveillance across Aspirin.",
        analyticalMethod: "signal-surveillance",
        sources: ["faers", "literature"],
        targetProducts: [{ id: "p1", name: "Aspirin", status: "active" }],
        suggestedPrompts: ["Scan aspirin"],
        suggestedIntents: [{ title: "Scan", subtitle: "Signals" }],
        confidence: "high",
      },
      placeholder: "What are you researching?",
    });

    expect(inferDiscoveryIntentMock).toHaveBeenCalledWith("aspirin", [{ id: "p1", name: "Aspirin", status: "active" }]);
  });
});
