import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireRoleMock, generateSignalExportMock } = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  generateSignalExportMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
  return {
    ...actual,
    requireRole: requireRoleMock,
  };
});

vi.mock("@/lib/services/safety/export-service", async () => {
  const actual = await vi.importActual<typeof import("@/lib/services/safety/export-service")>(
    "@/lib/services/safety/export-service"
  );
  return {
    ...actual,
    safetyExportService: {
      ...actual.safetyExportService,
      generateSignalExport: generateSignalExportMock,
    },
  };
});

import { POST } from "@/app/api/safety/signals/[signalId]/export/route";

describe("POST /api/safety/signals/[signalId]/export error contract", () => {
  beforeEach(() => {
    requireRoleMock.mockReset();
    generateSignalExportMock.mockReset();
  });

  it("passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/export", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-export-unauth-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ format: "PDF" }),
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-export-unauth-1");
  });

  it("returns 400 validation response with correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/export", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-export-invalid-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ format: "TXT" }),
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(400);
    expect(res.headers.get("X-Request-ID")).toBe("safety-export-invalid-1");
  });

  it("preserves 404 not-found mapping and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    generateSignalExportMock.mockRejectedValueOnce(new Error("Signal sig-1 not found"));

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/export", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-export-not-found-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ format: "PDF" }),
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(404);
    expect(res.headers.get("X-Request-ID")).toBe("safety-export-not-found-1");
    expect(await res.json()).toEqual({ error: "Signal sig-1 not found" });
  });

  it("returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    generateSignalExportMock.mockRejectedValueOnce(new Error("export backend unavailable"));

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/export", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-export-fail-1",
        "X-Tenant-ID": "tenant-a",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ format: "PDF" }),
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-export-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-export-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("returns export payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    generateSignalExportMock.mockResolvedValueOnce({
      exportArtifactId: "artifact-1",
      format: "PDF",
      title: "Signal Export",
    });

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/export", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-export-ok-1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ format: "PDF" }),
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-export-ok-1");

    expect(await res.json()).toEqual({
      exportArtifactId: "artifact-1",
      format: "PDF",
      title: "Signal Export",
    });
    expect(generateSignalExportMock).toHaveBeenCalledWith({
      signalId: "sig-1",
      exportFormat: "PDF",
      actor: "u-1",
      actorRole: "pv_reviewer",
    });
  });
});
