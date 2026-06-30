import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireRoleMock, generateSummaryDraftMock } = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  generateSummaryDraftMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
  return {
    ...actual,
    requireRole: requireRoleMock,
  };
});

vi.mock("@/lib/services/safety/ai-summary-service", async () => {
  const actual = await vi.importActual<typeof import("@/lib/services/safety/ai-summary-service")>(
    "@/lib/services/safety/ai-summary-service"
  );
  return {
    ...actual,
    safetyAiSummaryService: {
      ...actual.safetyAiSummaryService,
      generateSummaryDraft: generateSummaryDraftMock,
    },
  };
});

import { POST } from "@/app/api/safety/signals/[signalId]/summary-draft/route";

describe("POST /api/safety/signals/[signalId]/summary-draft error contract", () => {
  beforeEach(() => {
    requireRoleMock.mockReset();
    generateSummaryDraftMock.mockReset();
  });

  it("passes through unauthorized response and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/summary-draft", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-summary-unauth-1",
      },
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-summary-unauth-1");
  });

  it("preserves 404 not-found mapping and injects correlation header", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    generateSummaryDraftMock.mockRejectedValueOnce(new Error("Signal sig-1 not found"));

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/summary-draft", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-summary-not-found-1",
      },
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(404);
    expect(res.headers.get("X-Request-ID")).toBe("safety-summary-not-found-1");

    const body = await res.json();
    expect(body).toEqual({ error: "Signal sig-1 not found" });
  });

  it("returns M11-2 envelope fields on unhandled failures", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    generateSummaryDraftMock.mockRejectedValueOnce(new Error("summary generation unavailable"));

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/summary-draft", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-summary-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-summary-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-summary-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("returns summary draft payload on success", async () => {
    requireRoleMock.mockResolvedValue({ user: { id: "u-1", role: "pv_reviewer" } });
    generateSummaryDraftMock.mockResolvedValueOnce({ draft: "summary text" });

    const req = new NextRequest("http://localhost/api/safety/signals/sig-1/summary-draft", {
      method: "POST",
      headers: {
        "X-Request-ID": "safety-summary-ok-1",
      },
    });

    const res = await POST(req, { params: Promise.resolve({ signalId: "sig-1" }) });
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-summary-ok-1");

    const body = await res.json();
    expect(body).toEqual({ draft: "summary text" });
    expect(generateSummaryDraftMock).toHaveBeenCalledWith("sig-1");
  });
});
