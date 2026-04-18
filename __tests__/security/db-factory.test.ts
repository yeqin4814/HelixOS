import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

describe("Database Factory", () => {
    const originalEnv = { ...process.env };

    beforeEach(() => {
        vi.resetModules();
        // Clear relevant env vars
        delete process.env.TURSO_DATABASE_URL;
        delete process.env.TURSO_AUTH_TOKEN;
        delete process.env.VERCEL;
        process.env.NODE_ENV = "test";
    });

    afterEach(() => {
        process.env = { ...originalEnv };
    });

    it("returns LocalDB in development", async () => {
        process.env.NODE_ENV = "development";
        const { createDatabase } = await import("@/lib/db/index");
        const db = createDatabase();
        expect(db.constructor.name).toBe("LocalDB");
    });

    it("returns RemoteDB when Turso configured", async () => {
        process.env.TURSO_DATABASE_URL = "libsql://test.turso.io";
        process.env.TURSO_AUTH_TOKEN = "test-token";
        const { createDatabase } = await import("@/lib/db/index");
        const db = createDatabase();
        expect(db.constructor.name).toBe("RemoteDB");
    });

    it("throws in production without Turso", async () => {
        process.env.NODE_ENV = "production";
        await expect(async () => {
            await import("@/lib/db/index");
        }).rejects.toThrow("TURSO_DATABASE_URL");
    });

    it("throws in production when VERCEL is set without Turso", async () => {
        process.env.NODE_ENV = "production";
        process.env.VERCEL = "1";
        await expect(async () => {
            await import("@/lib/db/index");
        }).rejects.toThrow("TURSO_DATABASE_URL");
    });
});

describe("MockDB operations throw", () => {
    it("execute throws instead of silently succeeding", async () => {
        const { MockDB } = await import("@/lib/db/mock");
        const mock = new MockDB();
        await expect(mock.execute("SELECT 1")).rejects.toThrow("Database not configured");
    });

    it("query throws instead of silently succeeding", async () => {
        const { MockDB } = await import("@/lib/db/mock");
        const mock = new MockDB();
        await expect(mock.query("SELECT 1")).rejects.toThrow("Database not configured");
    });

    it("batch throws instead of silently succeeding", async () => {
        const { MockDB } = await import("@/lib/db/mock");
        const mock = new MockDB();
        await expect(mock.batch([{ sql: "SELECT 1" }])).rejects.toThrow("Database not configured");
    });
});
