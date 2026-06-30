import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { searchMock } = vi.hoisted(() => ({
  searchMock: vi.fn(),
}));

vi.mock("@/lib/adapters/athena", () => ({
  athenaAdapter: {
    search: searchMock,
  },
}));

import { GET } from "@/app/api/athena/route";

describe("GET /api/athena error contract", () => {
  beforeEach(() => {
    searchMock.mockReset();
  });

  it("returns 400 for missing query and echoes X-Request-ID", async () => {
    const req = new NextRequest("http://localhost/api/athena", {
      headers: {
        "X-Request-ID": "athena-req-1",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(400);
    expect(res.headers.get("X-Request-ID")).toBe("athena-req-1");

    const body = await res.json();
    expect(body).toEqual(expect.objectContaining({
      success: false,
      error: "Missing query parameter",
    }));
  });

  it("returns envelope fields on unhandled failures", async () => {
    searchMock.mockRejectedValueOnce(new Error("adapter down"));

    const req = new NextRequest("http://localhost/api/athena?query=diabetes", {
      headers: {
        "X-Request-ID": "athena-req-2",
        "X-Tenant-ID": "tenant-1",
      },
    });

    const res = await GET(req);
    expect(res.status).toBe(500);
    expect(res.headers.get("X-Request-ID")).toBe("athena-req-2");

    const body = await res.json();
    expect(body).toEqual(expect.objectContaining({
      success: false,
      error: expect.any(String),
      code: "INTERNAL_SERVER_ERROR",
      retryable: false,
      correlationId: "athena-req-2",
      tenantId: "tenant-1",
    }));
  });

  it("returns adapter results for valid query", async () => {
    searchMock.mockResolvedValueOnce([{ id: "1", name: "Diabetes", type: "asset" }]);

    const req = new NextRequest("http://localhost/api/athena?query=diabetes");
    const res = await GET(req);

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual([{ id: "1", name: "Diabetes", type: "asset" }]);
  });
});
