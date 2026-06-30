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

import { POST } from "@/app/api/governance/revert/route";

describe("POST /api/governance/revert error contract", () => {
  beforeEach(() => {
    requireAuthenticatedMock.mockReset();
    dispatchSemanticActionMock.mockReset();
  });

  it("passes through unauthorized response and injects correlation header", async () => {
    requireAuthenticatedMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/governance/revert", {
      method: "POST",
      headers: {
        "X-Request-ID": "gov-revert-unauth-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ actionId: "a1" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("gov-revert-unauth-1");
  });

  it("returns 400 validation response with correlation header", async () => {
    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });

    const req = new NextRequest("http://localhost/api/governance/revert", {
      method: "POST",
      headers: {
        "X-Request-ID": "gov-revert-invalid-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ actionId: "" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    expect(res.headers.get("X-Request-ID")).toBe("gov-revert-invalid-1");
  });

  it("returns M11-2 envelope fields on unhandled failures", async () => {
    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });
    dispatchSemanticActionMock.mockRejectedValueOnce(new Error("revert backend unavailable"));

    const req = new NextRequest("http://localhost/api/governance/revert", {
      method: "POST",
      headers: {
        "X-Request-ID": "gov-revert-fail-1",
        "X-Tenant-ID": "tenant-a",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ actionId: "act-1" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("gov-revert-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "gov-revert-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("returns success payload from RevertGovernanceAction", async () => {
    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });
    dispatchSemanticActionMock.mockResolvedValueOnce({ status: "ok" });

    const req = new NextRequest("http://localhost/api/governance/revert", {
      method: "POST",
      headers: {
        "X-Request-ID": "gov-revert-ok-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ actionId: "act-1" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("gov-revert-ok-1");

    const body = await res.json();
    expect(body).toEqual({ success: true, status: "ok" });
    expect(dispatchSemanticActionMock).toHaveBeenCalledWith("RevertGovernanceAction", {
      actionId: "act-1",
    });
  });
});
