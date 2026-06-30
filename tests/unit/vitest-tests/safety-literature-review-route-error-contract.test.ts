import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireRoleMock, reviewSignalLiteratureMock } = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  reviewSignalLiteratureMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
  return {
    ...actual,
    requireRole: requireRoleMock,
  };
});

vi.mock("@/lib/services/safety/literature-service", async () => {
  const actual = await vi.importActual<typeof import("@/lib/services/safety/literature-service")>(
    "@/lib/services/safety/literature-service"
  );
  return {
    ...actual,
    safetyLiteratureService: {
      ...actual.safetyLiteratureService,
      reviewSignalLiterature: reviewSignalLiteratureMock,
    },
  };
});

import { PATCH } from "@/app/api/safety/signals/[signalId]/literature/[literatureId]/route";

describe("PATCH /api/safety/signals/[signalId]/literature/[literatureId] error contract", () => {
  beforeEach(() => {
    requireRoleMock.mockReset();
    reviewSignalLiteratureMock.mockReset();
  });

  it("passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/signals/s1/literature/l1", {
      method: "PATCH",
      headers: {
        "X-Request-ID": "safety-lit-unauth-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: "accepted" }),
    });

    const res = await PATCH(req, { params: Promise.resolve({ signalId: "s1", literatureId: "l1" }) });
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-lit-unauth-1");
  });

  it("returns 400 validation response with correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });

    const req = new NextRequest("http://localhost/api/safety/signals/s1/literature/l1", {
      method: "PATCH",
      headers: {
        "X-Request-ID": "safety-lit-invalid-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: "invalid-status" }),
    });

    const res = await PATCH(req, { params: Promise.resolve({ signalId: "s1", literatureId: "l1" }) });
    expect(res.status).toBe(400);
    expect(res.headers.get("X-Request-ID")).toBe("safety-lit-invalid-1");
  });

  it("preserves 404 not-found mapping and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    reviewSignalLiteratureMock.mockRejectedValueOnce(new Error("Literature link l1 not found"));

    const req = new NextRequest("http://localhost/api/safety/signals/s1/literature/l1", {
      method: "PATCH",
      headers: {
        "X-Request-ID": "safety-lit-not-found-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: "accepted" }),
    });

    const res = await PATCH(req, { params: Promise.resolve({ signalId: "s1", literatureId: "l1" }) });
    expect(res.status).toBe(404);
    expect(res.headers.get("X-Request-ID")).toBe("safety-lit-not-found-1");

    const body = await res.json();
    expect(body).toEqual({ error: "Literature link l1 not found" });
  });

  it("returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    reviewSignalLiteratureMock.mockRejectedValueOnce(new Error("literature review backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/signals/s1/literature/l1", {
      method: "PATCH",
      headers: {
        "X-Request-ID": "safety-lit-fail-1",
        "X-Tenant-ID": "tenant-a",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: "accepted" }),
    });

    const res = await PATCH(req, { params: Promise.resolve({ signalId: "s1", literatureId: "l1" }) });
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-lit-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-lit-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("returns literature review payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    reviewSignalLiteratureMock.mockResolvedValueOnce({
      link: { id: "l1", status: "accepted" },
      auditEvent: { id: "audit-1" },
    });

    const req = new NextRequest("http://localhost/api/safety/signals/s1/literature/l1", {
      method: "PATCH",
      headers: {
        "X-Request-ID": "safety-lit-ok-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: "accepted", rationale: "meets threshold" }),
    });

    const res = await PATCH(req, { params: Promise.resolve({ signalId: "s1", literatureId: "l1" }) });
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-lit-ok-1");

    const body = await res.json();
    expect(body).toEqual({ link: { id: "l1", status: "accepted" }, auditEvent: { id: "audit-1" } });
    expect(reviewSignalLiteratureMock).toHaveBeenCalledWith({
      signalId: "s1",
      literatureId: "l1",
      status: "accepted",
      rationale: "meets threshold",
      actor: "u-1",
      actorRole: "pv_reviewer",
    });
  });
});
