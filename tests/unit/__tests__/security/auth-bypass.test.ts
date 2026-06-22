import { describe, it, expect, vi, afterEach } from "vitest";

// Mock next/server
vi.mock("next/server", () => ({
    NextResponse: {
        json: (body: any, init?: any) => ({
            body,
            status: init?.status ?? 200,
        }),
    },
}));

const getSessionMock = vi.fn();

vi.mock("@/lib/auth", () => ({
    auth: {
        api: {
            getSession: getSessionMock,
        },
    },
}));

describe("DEV_BYPASS constant", () => {
    const originalEnv = { ...process.env };

    afterEach(() => {
        process.env = { ...originalEnv };
        vi.resetModules();
    });

    it("is false in production", async () => {
        process.env.NODE_ENV = "production";
        delete process.env.VERCEL;
        vi.resetModules();
        getSessionMock.mockResolvedValue(null);

        const mod = await import("@/lib/api/route-security");

        const result = await mod.requireAuthenticated(new Request("http://localhost"));
        expect("response" in result).toBe(true);
        if ("response" in result) {
            expect((result.response as any).status).toBe(401);
        }
    });

    it("is false on Vercel production", async () => {
        process.env.NODE_ENV = "production";
        process.env.VERCEL = "1";
        vi.resetModules();
        getSessionMock.mockResolvedValue(null);

        const mod = await import("@/lib/api/route-security");

        const result = await mod.requireAuthenticated(new Request("http://localhost"));
        expect("response" in result).toBe(true);
        if ("response" in result) {
            expect((result.response as any).status).toBe(401);
        }
    });

    it("is true only in development", async () => {
        process.env.NODE_ENV = "development";
        vi.resetModules();
        getSessionMock.mockResolvedValue(null);

        const mod = await import("@/lib/api/route-security");

        const result = await mod.requireAuthenticated(new Request("http://localhost"));
        expect("user" in result).toBe(true);
        if ("user" in result) {
            expect(result.user.id).toBe("demo-user");
        }
    });
});

describe("requireAuthenticated", () => {
    const originalEnv = { ...process.env };

    afterEach(() => {
        process.env = { ...originalEnv };
        vi.resetModules();
    });

    it("returns 401 in production without session", async () => {
        process.env.NODE_ENV = "production";
        delete process.env.VERCEL;
        vi.resetModules();
        getSessionMock.mockResolvedValue(null);

        const mod = await import("@/lib/api/route-security");

        const result = await mod.requireAuthenticated(new Request("http://localhost"));
        expect("response" in result).toBe(true);
        if ("response" in result) {
            expect((result.response as any).status).toBe(401);
            expect((result.response as any).body.error).toBe("Authentication required");
        }
    });

    it("returns dev user in development without session", async () => {
        process.env.NODE_ENV = "development";
        vi.resetModules();
        getSessionMock.mockResolvedValue(null);

        const mod = await import("@/lib/api/route-security");

        const result = await mod.requireAuthenticated(new Request("http://localhost"));
        expect("user" in result).toBe(true);
        if ("user" in result) {
            expect(result.user.id).toBe("demo-user");
            expect(result.user.email).toBe("demo@helix.os");
            expect(result.user.role).toBe("pv_admin");
        }
    });

    it("returns real user when session exists", async () => {
        process.env.NODE_ENV = "production";
        vi.resetModules();

        const mod = await import("@/lib/api/route-security");
        const realUser = { id: "real-123", email: "real@example.com", role: "business_user" as const };
        getSessionMock.mockResolvedValue({ user: realUser });

        const result = await mod.requireAuthenticated(new Request("http://localhost"));
        expect("user" in result).toBe(true);
        if ("user" in result) {
            expect(result.user).toEqual(realUser);
            expect(result.user.id).not.toBe("dev-user");
        }
    });

    it("allows unlocked demo session cookie in production", async () => {
        process.env.NODE_ENV = "production";
        delete process.env.VERCEL;
        vi.resetModules();
        getSessionMock.mockResolvedValue(null);

        const mod = await import("@/lib/api/route-security");

        const result = await mod.requireAuthenticated(
            new Request("http://localhost", {
                headers: {
                    cookie: "helix_session_unlocked=true",
                },
            })
        );

        expect("user" in result).toBe(true);
        if ("user" in result) {
            expect(result.user.id).toBe("demo-user");
            expect(result.user.role).toBe("pv_admin");
        }
    });
});

describe("requireRole", () => {
    const originalEnv = { ...process.env };

    afterEach(() => {
        process.env = { ...originalEnv };
        vi.resetModules();
    });

    it("returns 403 when user lacks required role", async () => {
        process.env.NODE_ENV = "production";
        vi.resetModules();

        const mod = await import("@/lib/api/route-security");
        const viewer = { id: "user-1", email: "viewer@example.com", role: "business_user" as const };
        getSessionMock.mockResolvedValue({ user: viewer });

        const result = await mod.requireRole(new Request("http://localhost"), ["admin"]);
        expect("response" in result).toBe(true);
        if ("response" in result) {
            expect((result.response as any).status).toBe(403);
            expect((result.response as any).body.error).toBe("Forbidden");
        }
    });

    it("allows Safety routes in development via the bypass role", async () => {
        process.env.NODE_ENV = "development";
        vi.resetModules();

        const mod = await import("@/lib/api/route-security");

        const result = await mod.requireRole(new Request("http://localhost"), ["pv_admin"]);
        expect("user" in result).toBe(true);
        if ("user" in result) {
            expect(result.user.role).toBe("pv_admin");
        }
    });
});
