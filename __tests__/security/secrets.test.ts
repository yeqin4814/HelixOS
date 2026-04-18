import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "fs";
import path from "path";

// ─── Static source-code scanning tests ───

describe("hardcoded secrets", () => {
  it("auth.ts has no hardcoded fallback secret", () => {
    const content = fs.readFileSync(
      path.resolve(__dirname, "../../lib/auth.ts"),
      "utf-8"
    );
    expect(content).not.toMatch(/HelixOS-Demo-Secret/);
    expect(content).not.toMatch(/\|\|\s*["'][^"']+["']/); // no || "fallback" pattern on secret line
  });

  it("auth-context.tsx has no hardcoded password", () => {
    const content = fs.readFileSync(
      path.resolve(__dirname, "../../components/auth-context.tsx"),
      "utf-8"
    );
    expect(content).not.toContain("HelixOS2026");
  });
});

// ─── Auth startup behavior ───

describe("auth secret validation", () => {
  const originalEnv = process.env.BETTER_AUTH_SECRET;

  afterEach(() => {
    // Restore
    if (originalEnv !== undefined) {
      process.env.BETTER_AUTH_SECRET = originalEnv;
    } else {
      delete process.env.BETTER_AUTH_SECRET;
    }
    vi.resetModules();
  });

  it("throws when BETTER_AUTH_SECRET is not set", async () => {
    delete process.env.BETTER_AUTH_SECRET;

    // Mock heavy dependencies so we only test the secret validation
    vi.doMock("better-auth", () => ({
      betterAuth: (config: any) => {
        // The secret should have been validated BEFORE calling betterAuth
        // If we get here with no secret and no fallback, that's the old bug
        return config;
      },
    }));
    vi.doMock("better-auth/plugins", () => ({ admin: () => ({}) }));
    vi.doMock("@libsql/client", () => ({
      createClient: () => ({ execute: async () => ({ rows: [] }) }),
    }));

    await expect(() => import("../../lib/auth")).rejects.toThrow(
      "BETTER_AUTH_SECRET"
    );
  });
});

// ─── Protocols API stack trace leak ───

describe("protocols API error handling", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("does not leak stack traces in error response", async () => {
    vi.doMock("@/lib/repositories/protocol-repository", () => ({
      ProtocolRepository: {
        findAll: vi.fn().mockRejectedValue(new Error("DB connection failed")),
      },
    }));

    const { GET } = await import("../../app/api/protocols/route");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).not.toHaveProperty("stack");
  });

  it("does not leak raw error.message in production", async () => {
    vi.doMock("@/lib/repositories/protocol-repository", () => ({
      ProtocolRepository: {
        findAll: vi
          .fn()
          .mockRejectedValue(new Error("SQLITE_ERROR: no such table: protocols")),
      },
    }));

    const { GET } = await import("../../app/api/protocols/route");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.error).toBe("Internal Server Error");
    // details should not contain the raw internal error message
    expect(body.details).toBeUndefined();
  });
});
