import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireAuthenticatedMock, listSignalsWithContextMock } = vi.hoisted(() => ({
  requireAuthenticatedMock: vi.fn(),
  listSignalsWithContextMock: vi.fn(),
}));

vi.mock("@/lib/api/route-security", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/route-security")>("@/lib/api/route-security");
  return {
    ...actual,
    requireAuthenticated: requireAuthenticatedMock,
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
      listSignalsWithContext: listSignalsWithContextMock,
    },
  };
});

import { GET } from "@/app/api/safety/signals/route";

describe("GET /api/safety/signals error contract", () => {
  beforeEach(() => {
    requireAuthenticatedMock.mockReset();
    listSignalsWithContextMock.mockReset();
  });

  it("passes through unauthorized response and injects correlation header", async () => {
    requireAuthenticatedMock.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = new NextRequest("http://localhost/api/safety/signals", {
      headers: {
        "X-Request-ID": "safety-signals-unauth-1",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(401);
    expect(res.headers.get("X-Request-ID")).toBe("safety-signals-unauth-1");
  });

  it("returns 400 validation response with correlation header", async () => {
    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });

    const req = new NextRequest("http://localhost/api/safety/signals?state=invalid-state", {
      headers: {
        "X-Request-ID": "safety-signals-invalid-1",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(400);
    expect(res.headers.get("X-Request-ID")).toBe("safety-signals-invalid-1");
  });

  it("returns M11-2 envelope fields on unhandled failures", async () => {
    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });
    listSignalsWithContextMock.mockRejectedValueOnce(new Error("safety DB unavailable"));

    const req = new NextRequest("http://localhost/api/safety/signals?state=candidate", {
      headers: {
        "X-Request-ID": "safety-signals-fail-1",
        "X-Tenant-ID": "tenant-a",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("safety-signals-fail-1");

    const body = await res.json();
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String),
        code: "INTERNAL_SERVER_ERROR",
        retryable: false,
        correlationId: "safety-signals-fail-1",
        tenantId: "tenant-a",
      })
    );
  });

  it("returns safety signals payload on success", async () => {
    requireAuthenticatedMock.mockResolvedValue({ user: { id: "u-1" } });
    listSignalsWithContextMock.mockResolvedValueOnce([{ id: "sig-1" }]);

    const req = new NextRequest("http://localhost/api/safety/signals?state=candidate", {
      headers: {
        "X-Request-ID": "safety-signals-ok-1",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Request-ID")).toBe("safety-signals-ok-1");

    const body = await res.json();
    expect(body).toEqual({ signals: [{ id: "sig-1" }] });
    expect(listSignalsWithContextMock).toHaveBeenCalledWith({ state: "candidate" });
  });
});
