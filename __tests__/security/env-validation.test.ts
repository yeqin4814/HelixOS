import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

describe("Environment Validation", () => {
    const originalEnv = { ...process.env };

    beforeEach(() => {
        vi.resetModules();
        // Clear all relevant vars
        delete process.env.BETTER_AUTH_SECRET;
        delete process.env.TURSO_DATABASE_URL;
        delete process.env.TURSO_AUTH_TOKEN;
        delete process.env.OPENAI_API_KEY;
        delete process.env.NEXUS_BASE_URL;
        delete process.env.DOCLING_API_URL;
        process.env.NODE_ENV = "test";
    });

    afterEach(() => {
        process.env = { ...originalEnv };
    });

    it("throws when BETTER_AUTH_SECRET is missing", async () => {
        process.env.NODE_ENV = "production";
        process.env.TURSO_DATABASE_URL = "libsql://test.turso.io";
        process.env.TURSO_AUTH_TOKEN = "test-token";
        // BETTER_AUTH_SECRET not set
        await expect(async () => {
            await import("@/lib/env");
        }).rejects.toThrow("BETTER_AUTH_SECRET");
    });

    it("throws in production when TURSO vars missing", async () => {
        process.env.NODE_ENV = "production";
        process.env.BETTER_AUTH_SECRET = "test-secret";
        // TURSO vars not set
        await expect(async () => {
            await import("@/lib/env");
        }).rejects.toThrow("TURSO_DATABASE_URL");
    });

    it("succeeds in development with minimal vars", async () => {
        process.env.NODE_ENV = "development";
        process.env.BETTER_AUTH_SECRET = "dev-secret";
        const mod = await import("@/lib/env");
        expect(mod.env.BETTER_AUTH_SECRET).toBe("dev-secret");
    });

    it("exports typed env object with correct values", async () => {
        process.env.NODE_ENV = "production";
        process.env.BETTER_AUTH_SECRET = "my-secret";
        process.env.TURSO_DATABASE_URL = "libsql://test.turso.io";
        process.env.TURSO_AUTH_TOKEN = "my-token";
        process.env.OPENAI_API_KEY = "sk-test";
        const mod = await import("@/lib/env");
        expect(mod.env.TURSO_DATABASE_URL).toBe("libsql://test.turso.io");
        expect(mod.env.TURSO_AUTH_TOKEN).toBe("my-token");
        expect(mod.env.BETTER_AUTH_SECRET).toBe("my-secret");
        expect(mod.env.OPENAI_API_KEY).toBe("sk-test");
    });
});
