import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireAuthenticatedMock, dispatchSemanticActionMock } = vi.hoisted(() => ({
  requireAuthenticatedMock: vi.fn(),
  dispatchSemanticActionMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
  return {
    ...actual,
    requireAuthenticated: requireAuthenticatedMock,
  };
});

vi.mock("@/lib/actions/semantic-actions", async () => {
  const actual = await vi.importActual<typeof import("@/lib/actions/semantic-actions")>("@/lib/actions/semantic-actions");
  return {
    ...actual,
    dispatchSemanticAction: dispatchSemanticActionMock,
  };
});

import { GET } from "@/app/api/governance/audit/route";

describe("GET /api/governance/audit error contract", () => {
  beforeEach(() => {
    requireAuthenticatedMock.mockReset();
    dispatchSemanticActionMock.mockReset();
  });

  it("passes through unauthorized response and injects correlation header", async () => {
    requireAuthenticatedMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/governance/audit", {
      headers: {
        "X-Request-ID": "gov-unauth-1",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("gov-unauth-1");
  });

  it("returns M11-2 envelope fields on unhandled failures", async () => {
    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });
    dispatchSemanticActionMock.mockRejectedValueOnce(new Error("audit backend unavailable"));

    const req = new NextRequest("http://localhost/api/governance/audit", {
      headers: {
        "X-Request-ID": "gov-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("gov-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "gov-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("returns success payload from AuditAgentActivity", async () => {
    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });
    dispatchSemanticActionMock.mockResolvedValueOnce({ records: [] });

    const req = new NextRequest("http://localhost/api/governance/audit", {
      headers: {
        "X-Request-ID": "gov-ok-1",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("gov-ok-1");

    const body = await res.json();
    expect(body).toEqual({ success: true, records: [] });
    expect(dispatchSemanticActionMock).toHaveBeenCalledWith("AuditAgentActivity", {});
  });
});
