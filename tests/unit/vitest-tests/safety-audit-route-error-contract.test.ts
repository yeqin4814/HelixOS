import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireRoleMock, listSignalEventsMock } = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  listSignalEventsMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
  return {
    ...actual,
    requireRole: requireRoleMock,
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
      listSignalEvents: listSignalEventsMock,
    },
  };
});

import { GET } from "@/app/api/safety/audit/route";

describe("GET /api/safety/audit error contract", () => {
  beforeEach(() => {
    requireRoleMock.mockReset();
    listSignalEventsMock.mockReset();
  });

  it("passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/audit?signalId=sig-1", {
      headers: { "X-Request-ID": "safety-audit-unauth-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-audit-unauth-1");
  });

  it("returns 400 validation response with correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });

    const req = new NextRequest("http://localhost/api/safety/audit", {
      headers: { "X-Request-ID": "safety-audit-invalid-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(400);
    expect(res.headers.get("X-Request-ID")).toBe("safety-audit-invalid-1");
    expect(await res.json()).toEqual({ error: "signalId is required" });
  });

  it("returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    listSignalEventsMock.mockRejectedValueOnce(new Error("audit backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/audit?signalId=sig-1", {
      headers: {
        "X-Request-ID": "safety-audit-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-audit-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-audit-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("returns events payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    listSignalEventsMock.mockResolvedValueOnce([{ id: "evt-1" }]);

    const req = new NextRequest("http://localhost/api/safety/audit?signalId=sig-1", {
      headers: { "X-Request-ID": "safety-audit-ok-1" },
    });

    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-audit-ok-1");
    expect(await res.json()).toEqual({ events: [{ id: "evt-1" }] });
    expect(listSignalEventsMock).toHaveBeenCalledWith("sig-1");
  });
});
