import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireRoleMock, analyzeFaersSignalsMock } = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  analyzeFaersSignalsMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
  return {
    ...actual,
    requireRole: requireRoleMock,
  };
});

vi.mock("@/lib/services/safety/faers-signal-service", async () => {
  const actual = await vi.importActual<typeof import("@/lib/services/safety/faers-signal-service")>(
    "@/lib/services/safety/faers-signal-service"
  );
  return {
    ...actual,
    analyzeFaersSignals: analyzeFaersSignalsMock,
  };
});

import { GET } from "@/app/api/safety/faers-signals/route";

describe("GET /api/safety/faers-signals error contract", () => {
  beforeEach(() => {
    requireRoleMock.mockReset();
    analyzeFaersSignalsMock.mockReset();
  });

  it("passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/faers-signals?drug=aspirin", {
      headers: { "X-Request-ID": "safety-faers-signals-unauth-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-faers-signals-unauth-1");
  });

  it("returns 400 validation response with correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_read_only" } });

    const req = new NextRequest("http://localhost/api/safety/faers-signals", {
      headers: { "X-Request-ID": "safety-faers-signals-invalid-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(400);
    expect(res.headers.get("X-Request-ID")).toBe("safety-faers-signals-invalid-1");
    expect(await res.json()).toEqual({ error: "drug is required" });
  });

  it("returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_read_only" } });
    analyzeFaersSignalsMock.mockRejectedValueOnce(new Error("faers backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/faers-signals?drug=aspirin&limit=5", {
      headers: {
        "X-Request-ID": "safety-faers-signals-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-faers-signals-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-faers-signals-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("returns FAERS payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_read_only" } });
    analyzeFaersSignalsMock.mockResolvedValueOnce({
      drug: "aspirin",
      totalReports: 0,
      signals: [],
    });

    const req = new NextRequest(
      "http://localhost/api/safety/faers-signals?drug=aspirin&from=20240101&to=20241231&seriousOnly=true&limit=5",
      {
        headers: { "X-Request-ID": "safety-faers-signals-ok-1" },
      }
    );

    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-faers-signals-ok-1");
    expect(await res.json()).toEqual({
      drug: "aspirin",
      totalReports: 0,
      signals: [],
    });
    expect(analyzeFaersSignalsMock).toHaveBeenCalledWith({
      drug: "aspirin",
      dateFrom: "20240101",
      dateTo: "20241231",
      seriousOnly: true,
      limit: 5,
    });
  });
});
