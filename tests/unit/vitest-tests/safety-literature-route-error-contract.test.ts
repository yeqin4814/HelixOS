import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireAuthenticatedMock, requireRoleMock, listSignalLiteratureMock, monitorSignalLiteratureMock } = vi.hoisted(
  () => ({
    requireAuthenticatedMock: vi.fn(),
    requireRoleMock: vi.fn(),
    listSignalLiteratureMock: vi.fn(),
    monitorSignalLiteratureMock: vi.fn(),
  })
);

vi.mock("@/lib/api/route-security", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
  return {
    ...actual,
    requireAuthenticated: requireAuthenticatedMock,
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
      listSignalLiterature: listSignalLiteratureMock,
      monitorSignalLiterature: monitorSignalLiteratureMock,
    },
  };
});

import { GET, POST } from "@/app/api/safety/signals/[signalId]/literature/route";

describe("/api/safety/signals/[signalId]/literature route error contract", () => {
  beforeEach(() => {
    requireAuthenticatedMock.mockReset();
    requireRoleMock.mockReset();
    listSignalLiteratureMock.mockReset();
    monitorSignalLiteratureMock.mockReset();
  });

  it("GET passes through unauthorized response and injects correlation header", async () => {
    requireAuthenticatedMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/signals/s1/literature", {
      headers: {
        "X-Request-ID": "safety-lit-list-unauth-1",
      },
    });

    const res = await GET(req, { params: Promise.resolve({ signalId: "s1" }) });
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-lit-list-unauth-1");
  });

  it("GET returns M11-2 envelope fields on unhandled failures", async () => {
    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });
    listSignalLiteratureMock.mockRejectedValueOnce(new Error("literature list backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/signals/s1/literature", {
      headers: {
        "X-Request-ID": "safety-lit-list-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
    });

    const res = await GET(req, { params: Promise.resolve({ signalId: "s1" }) });
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-lit-list-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-lit-list-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("GET returns literature links payload on success", async () => {
    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });
    listSignalLiteratureMock.mockResolvedValueOnce([{ id: "l1" }]);

    const req = new NextRequest("http://localhost/api/safety/signals/s1/literature", {
      headers: {
        "X-Request-ID": "safety-lit-list-ok-1",
      },
    });

    const res = await GET(req, { params: Promise.resolve({ signalId: "s1" }) });
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-lit-list-ok-1");

    const body = await res.json();
    expect(body).toEqual({ links: [{ id: "l1" }] });
    expect(listSignalLiteratureMock).toHaveBeenCalledWith("s1");
  });

  it("POST passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/signals/s1/literature", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-lit-monitor-unauth-1",
      },
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "s1" }) });
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-lit-monitor-unauth-1");
  });

  it("POST preserves 404 not-found mapping and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    monitorSignalLiteratureMock.mockRejectedValueOnce(new Error("Signal s1 not found"));

    const req = new NextRequest("http://localhost/api/safety/signals/s1/literature", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-lit-monitor-not-found-1",
      },
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "s1" }) });
    expect(res.status).toBe(404);
    expect(res.headers.get("X-Request-ID")).toBe("safety-lit-monitor-not-found-1");

    const body = await res.json();
    expect(body).toEqual({ error: "Signal s1 not found" });
  });

  it("POST returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    monitorSignalLiteratureMock.mockRejectedValueOnce(new Error("literature monitor backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/signals/s1/literature", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-lit-monitor-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "s1" }) });
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-lit-monitor-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-lit-monitor-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("POST returns monitor payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    monitorSignalLiteratureMock.mockResolvedValueOnce({
      links: [{ id: "l1" }],
      query: "aspirin rash",
      createdCount: 2,
      updatedCount: 1,
    });

    const req = new NextRequest("http://localhost/api/safety/signals/s1/literature", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-lit-monitor-ok-1",
      },
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "s1" }) });
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-lit-monitor-ok-1");

    const body = await res.json();
    expect(body).toEqual({
      links: [{ id: "l1" }],
      summary: {
        query: "aspirin rash",
        createdCount: 2,
        updatedCount: 1,
      },
    });
    expect(monitorSignalLiteratureMock).toHaveBeenCalledWith("s1");
  });
});
