import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireRoleMock, transitionSignalMock, recordTransitionActionMock } = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  transitionSignalMock: vi.fn(),
  recordTransitionActionMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
  return {
    ...actual,
    requireRole: requireRoleMock,
  };
});

vi.mock("@/lib/services/safety/import-service", async () => {
  const actual = await vi.importActual<typeof import("@/lib/services/safety/import-service")>(
    "@/lib/services/safety/import-service"
  );
  return {
    ...actual,
    safetyImportService: {
      ...actual.safetyImportService,
      transitionSignal: transitionSignalMock,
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
      recordTransitionAction: recordTransitionActionMock,
    },
  };
});

import { POST } from "@/app/api/safety/signals/[signalId]/transition/route";

describe("POST /api/safety/signals/[signalId]/transition error contract", () => {
  beforeEach(() => {
    requireRoleMock.mockReset();
    transitionSignalMock.mockReset();
    recordTransitionActionMock.mockReset();
  });

  it("passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/transition", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-transition-unauth-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ toState: "monitor", rationale: "needed" }),
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-transition-unauth-1");
  });

  it("returns 400 validation response with correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/transition", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-transition-invalid-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ toState: "invalid-state", rationale: "needed" }),
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(400);
    expect(res.headers.get("X-Request-ID")).toBe("safety-transition-invalid-1");
  });

  it("returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    transitionSignalMock.mockRejectedValueOnce(new Error("transition backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/transition", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-transition-fail-1",
        "X-Tenant-ID": "tenant-a",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ toState: "monitor", rationale: "needed" }),
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-transition-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-transition-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("maps not found failures to 404", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    transitionSignalMock.mockRejectedValueOnce(new Error("signal not found"));

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/transition", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-transition-not-found-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ toState: "monitor", rationale: "needed" }),
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "signal not found" });
  });

  it("maps assignment validation failures to 400", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    transitionSignalMock.mockRejectedValueOnce(new Error("Assignment is required before transition"));

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/transition", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-transition-assignment-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ toState: "monitor", rationale: "needed" }),
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Assignment is required before transition" });
  });

  it("returns transition payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    transitionSignalMock.mockResolvedValueOnce({
      signal: { id: "sig-1", state: "monitor" },
      transition: { fromState: "candidate", toState: "monitor", rationale: "needed" },
    });
    recordTransitionActionMock.mockResolvedValueOnce({ id: "audit-1" });

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/transition", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-transition-ok-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ toState: "monitor", rationale: "needed" }),
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-transition-ok-1");

    const body = await res.json();
    expect(body).toEqual({
      signal: { id: "sig-1", state: "monitor" },
      transition: { fromState: "candidate", toState: "monitor", rationale: "needed" },
      auditEvent: { id: "audit-1" },
    });

    expect(transitionSignalMock).toHaveBeenCalledWith({
      signalId: "sig-1",
      toState: "monitor",
      actor: "u-1",
      actorRole: "pv_reviewer",
      rationale: "needed",
    });
  });
});
