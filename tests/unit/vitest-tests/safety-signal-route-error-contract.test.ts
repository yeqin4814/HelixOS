import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const {
  requireAuthenticatedMock,
  requireRoleMock,
  getSignalDetailMock,
  assignSignalMock,
  recordAssignmentActionMock,
} = vi.hoisted(() => ({
  requireAuthenticatedMock: vi.fn(),
  requireRoleMock: vi.fn(),
  getSignalDetailMock: vi.fn(),
  assignSignalMock: vi.fn(),
  recordAssignmentActionMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
  return {
    ...actual,
    requireAuthenticated: requireAuthenticatedMock,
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
      getSignalDetail: getSignalDetailMock,
      assignSignal: assignSignalMock,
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
      recordAssignmentAction: recordAssignmentActionMock,
    },
  };
});

import { GET, PATCH } from "@/app/api/safety/signals/[signalId]/route";

describe("/api/safety/signals/[signalId] route error contract", () => {
  beforeEach(() => {
    requireAuthenticatedMock.mockReset();
    requireRoleMock.mockReset();
    getSignalDetailMock.mockReset();
    assignSignalMock.mockReset();
    recordAssignmentActionMock.mockReset();
  });

  it("GET passes through unauthorized response and injects correlation header", async () => {
    requireAuthenticatedMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1", {
      headers: { "X-Request-ID": "safety-signal-get-unauth-1" },
    });

    const res = await GET(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-signal-get-unauth-1");
  });

  it("GET preserves 404 not-found mapping and injects correlation header", async () => {
    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });
    getSignalDetailMock.mockResolvedValueOnce(null);

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1", {
      headers: { "X-Request-ID": "safety-signal-get-not-found-1" },
    });

    const res = await GET(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(404);
    expect(res.headers.get("X-Request-ID")).toBe("safety-signal-get-not-found-1");
    expect(await res.json()).toEqual({ error: "Signal not found" });
  });

  it("GET returns M11-2 envelope fields on unhandled failures", async () => {
    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });
    getSignalDetailMock.mockRejectedValueOnce(new Error("signal detail backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1", {
      headers: {
        "X-Request-ID": "safety-signal-get-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
    });

    const res = await GET(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-signal-get-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-signal-get-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("PATCH passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1", {
      method: "PATCH",
      headers: {
        "X-Request-ID": "safety-signal-patch-unauth-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ assignedToUser: "reviewer-1" }),
    });

    const res = await PATCH(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-signal-patch-unauth-1");
  });

  it("PATCH returns 400 validation response with correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1", {
      method: "PATCH",
      headers: {
        "X-Request-ID": "safety-signal-patch-invalid-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ rationale: "missing required operation" }),
    });

    const res = await PATCH(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(400);
    expect(res.headers.get("X-Request-ID")).toBe("safety-signal-patch-invalid-1");
  });

  it("PATCH returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    getSignalDetailMock.mockRejectedValueOnce(new Error("assignment backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1", {
      method: "PATCH",
      headers: {
        "X-Request-ID": "safety-signal-patch-fail-1",
        "X-Tenant-ID": "tenant-a",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ assignedToUser: "reviewer-1" }),
    });

    const res = await PATCH(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-signal-patch-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-signal-patch-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("PATCH returns assignment payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    getSignalDetailMock.mockResolvedValueOnce({ signal: { assignedToUser: "prev-user" } });
    assignSignalMock.mockResolvedValueOnce({ id: "sig-1", assignedToUser: "reviewer-1" });
    recordAssignmentActionMock.mockResolvedValueOnce({ id: "audit-1" });

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1", {
      method: "PATCH",
      headers: {
        "X-Request-ID": "safety-signal-patch-ok-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ assignedToUser: "reviewer-1", rationale: "handoff" }),
    });

    const res = await PATCH(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-signal-patch-ok-1");

    const body = await res.json();
    expect(body).toEqual({
      signal: { id: "sig-1", assignedToUser: "reviewer-1" },
      auditEvent: { id: "audit-1" },
    });

    expect(assignSignalMock).toHaveBeenCalledWith({ signalId: "sig-1", assignedToUser: "reviewer-1" });
    expect(recordAssignmentActionMock).toHaveBeenCalledWith({
      actor: "u-1",
      actorRole: "pv_reviewer",
      signalId: "sig-1",
      previousAssignee: "prev-user",
      assignedToUser: "reviewer-1",
      rationale: "handoff",
    });
  });
});
