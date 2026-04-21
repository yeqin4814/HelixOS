import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock axios before importing route
vi.mock("axios", () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: { ok: true } }),
    post: vi.fn().mockResolvedValue({ data: { ok: true } }),
  },
}));

// Mock route-security
const mockRequireAuthenticated = vi.fn();
vi.mock("@/lib/api/route-security", () => ({
  requireAuthenticated: (...args: unknown[]) => mockRequireAuthenticated(...args),
}));

import { GET, POST } from "@/app/api/nexus/route";
import { NextRequest } from "next/server";

function makeRequest(url: string, init?: RequestInit) {
  return new NextRequest(new URL(url, "http://localhost:3000"), init);
}

describe("Nexus proxy SSRF protection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // --- Auth tests ---

  it("POST rejects unauthenticated requests", async () => {
    mockRequireAuthenticated.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = makeRequest("/api/nexus", {
      method: "POST",
      body: JSON.stringify({ endpoint: "/api/health" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("GET rejects unauthenticated requests", async () => {
    mockRequireAuthenticated.mockResolvedValue({
      response: Response.json({ error: "Authentication required" }, { status: 401 }),
    });

    const req = makeRequest("/api/nexus?endpoint=/api/health");
    const res = await GET(req);
    expect(res.status).toBe(401);
  });

  // --- Path traversal / injection ---

  it("POST rejects path traversal attempts", async () => {
    mockRequireAuthenticated.mockResolvedValue({ user: { id: "u1", email: "a@b.c", role: "admin" } });

    const req = makeRequest("/api/nexus", {
      method: "POST",
      body: JSON.stringify({ endpoint: "../../etc/passwd" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/invalid|not allowed/i);
  });

  it("POST rejects protocol injection", async () => {
    mockRequireAuthenticated.mockResolvedValue({ user: { id: "u1", email: "a@b.c", role: "admin" } });

    const req = makeRequest("/api/nexus", {
      method: "POST",
      body: JSON.stringify({ endpoint: "http://evil.com/steal" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("GET rejects non-whitelisted paths", async () => {
    mockRequireAuthenticated.mockResolvedValue({ user: { id: "u1", email: "a@b.c", role: "admin" } });

    const req = makeRequest("/api/nexus?endpoint=/admin/delete-all");
    const res = await GET(req);
    expect(res.status).toBe(400);
  });

  // --- Happy path ---

  it("POST allows whitelisted nexus paths", async () => {
    mockRequireAuthenticated.mockResolvedValue({ user: { id: "u1", email: "a@b.c", role: "admin" } });

    const req = makeRequest("/api/nexus", {
      method: "POST",
      body: JSON.stringify({ endpoint: "/api/health" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
  });

  // --- Error detail leakage ---

  it("does not expose internal error details", async () => {
    mockRequireAuthenticated.mockResolvedValue({ user: { id: "u1", email: "a@b.c", role: "admin" } });

    const axios = await import("axios");
    const err: any = new Error("connect ECONNREFUSED");
    err.response = { status: 502, data: { secret: "internal-info" } };
    vi.mocked(axios.default.post).mockRejectedValueOnce(err);

    const req = makeRequest("/api/nexus", {
      method: "POST",
      body: JSON.stringify({ endpoint: "/api/health", data: {} }),
    });
    const res = await POST(req);
    const body = await res.json();
    expect(body).not.toHaveProperty("remoteResponse");
    expect(body).not.toHaveProperty("details");
    expect(JSON.stringify(body)).not.toContain("stack");
  });
});
