import { describe, it, expect } from "vitest";
import {
  createVersionedHandler,
  withApiVersion,
  extractApiVersion,
  deprecationHeaders,
  negotiateVersion,
  type ApiVersion,
  type VersionedHandler,
} from "@/lib/api/versioning";
import { NextRequest, NextResponse } from "next/server";

// Helper to create a mock NextRequest
function mockRequest(url: string, init?: RequestInit): NextRequest {
  return new NextRequest(new URL(url, "http://localhost:3000"), init);
}

describe("extractApiVersion", () => {
  it("extracts version 1 from /api/v1/foo", () => {
    expect(extractApiVersion("/api/v1/foo")).toBe(1);
  });

  it("extracts version 2 from /api/v2/bar/baz", () => {
    expect(extractApiVersion("/api/v2/bar/baz")).toBe(2);
  });

  it("returns null for unversioned /api/foo", () => {
    expect(extractApiVersion("/api/foo")).toBeNull();
  });

  it("returns null for non-api paths", () => {
    expect(extractApiVersion("/v1/foo")).toBeNull();
  });

  it("handles full URLs", () => {
    expect(extractApiVersion("http://localhost:3000/api/v1/users")).toBe(1);
  });
});

describe("withApiVersion", () => {
  it("adds X-API-Version header to response", () => {
    const response = NextResponse.json({ ok: true });
    const versioned = withApiVersion(1, response);
    expect(versioned.headers.get("X-API-Version")).toBe("1");
  });

  it("preserves existing response body and status", () => {
    const response = NextResponse.json({ data: "test" }, { status: 201 });
    const versioned = withApiVersion(2, response);
    expect(versioned.status).toBe(201);
    expect(versioned.headers.get("X-API-Version")).toBe("2");
  });
});

describe("deprecationHeaders", () => {
  it("returns Sunset and Link headers", () => {
    const sunset = new Date("2025-12-31T00:00:00Z");
    const link = "https://docs.example.com/api/v2/migration";
    const headers = deprecationHeaders(sunset, link);

    expect(headers["Sunset"]).toBe("Wed, 31 Dec 2025 00:00:00 GMT");
    expect(headers["Link"]).toBe(
      `<${link}>; rel="successor-version"`
    );
    expect(headers["Deprecation"]).toBe("true");
  });
});

describe("createVersionedHandler", () => {
  it("wraps a handler with version metadata", async () => {
    const handler = async (req: NextRequest) =>
      NextResponse.json({ message: "hello" });

    const versioned = createVersionedHandler(1, handler);

    expect(versioned.version).toBe(1);
    expect(typeof versioned.handler).toBe("function");
  });

  it("wrapped handler adds X-API-Version header automatically", async () => {
    const handler = async (req: NextRequest) =>
      NextResponse.json({ data: "test" });

    const versioned = createVersionedHandler(1, handler);
    const req = mockRequest("/api/v1/test");
    const res = await versioned.handler(req);

    expect(res.headers.get("X-API-Version")).toBe("1");
  });

  it("preserves original handler response data", async () => {
    const handler = async (req: NextRequest) =>
      NextResponse.json({ items: [1, 2, 3] }, { status: 200 });

    const versioned = createVersionedHandler(1, handler);
    const req = mockRequest("/api/v1/items");
    const res = await versioned.handler(req);
    const body = await res.json();

    expect(body.items).toEqual([1, 2, 3]);
    expect(res.status).toBe(200);
  });
});

describe("negotiateVersion", () => {
  it("returns requested version when supported", () => {
    expect(negotiateVersion(1, [1, 2])).toBe(1);
  });

  it("returns latest supported version when requested is not available", () => {
    expect(negotiateVersion(3, [1, 2])).toBe(2);
  });

  it("returns latest when no version requested (null)", () => {
    expect(negotiateVersion(null, [1, 2, 3])).toBe(3);
  });

  it("throws when no versions are supported", () => {
    expect(() => negotiateVersion(1, [])).toThrow();
  });
});

describe("ApiVersion type", () => {
  it("is a positive integer type", () => {
    const v: ApiVersion = 1;
    expect(v).toBe(1);
  });
});

describe("VersionedHandler type", () => {
  it("has version and handler properties", () => {
    const vh: VersionedHandler = {
      version: 1,
      handler: async (req: NextRequest) => NextResponse.json({}),
    };
    expect(vh.version).toBe(1);
    expect(typeof vh.handler).toBe("function");
  });
});
