import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Mock next/server
vi.mock("next/server", () => ({
    NextResponse: {
        json: (body: any, init?: any) => ({
            body,
            status: init?.status ?? 200,
        }),
    },
}));

// Mock auth-service so we control getSession
vi.mock("@/lib/api/auth-service", () => ({
    authService: {
        getSession: vi.fn(),
    },
    AuthService: vi.fn(),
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

        const mod = await import("@/lib/api/route-security");
        // In production with no session, requireAuthenticated should return 401 (not dev user)
        const { authService } = await import("@/lib/api/auth-service");
        vi.mocked(authService.getSession).mockResolvedValue(null);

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

        const mod = await import("@/lib/api/route-security");
        const { authService } = await import("@/lib/api/auth-service");
        vi.mocked(authService.getSession).mockResolvedValue(null);

        const result = await mod.requireAuthenticated(new Request("http://localhost"));
        expect("response" in result).toBe(true);
        if ("response" in result) {
            expect((result.response as any).status).toBe(401);
        }
    });

    it("is true only in development", async () => {
        process.env.NODE_ENV = "development";
        vi.resetModules();

        const mod = await import("@/lib/api/route-security");
        const { authService } = await import("@/lib/api/auth-service");
        vi.mocked(authService.getSession).mockResolvedValue(null);

        const result = await mod.requireAuthenticated(new Request("http://localhost"));
        expect("user" in result).toBe(true);
        if ("user" in result) {
            expect(result.user.id).toBe("dev-user");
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

        const mod = await import("@/lib/api/route-security");
        const { authService } = await import("@/lib/api/auth-service");
        vi.mocked(authService.getSession).mockResolvedValue(null);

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

        const mod = await import("@/lib/api/route-security");
        const { authService } = await import("@/lib/api/auth-service");
        vi.mocked(authService.getSession).mockResolvedValue(null);

        const result = await mod.requireAuthenticated(new Request("http://localhost"));
        expect("user" in result).toBe(true);
        if ("user" in result) {
            expect(result.user.id).toBe("dev-user");
            expect(result.user.email).toBe("dev@local");
            expect(result.user.role).toBe("admin");
        }
    });

    it("returns real user when session exists", async () => {
        process.env.NODE_ENV = "production";
        vi.resetModules();

        const mod = await import("@/lib/api/route-security");
        const { authService } = await import("@/lib/api/auth-service");
        const realUser = { id: "real-123", email: "real@example.com", role: "business_user" as const };
        vi.mocked(authService.getSession).mockResolvedValue(realUser);

        const result = await mod.requireAuthenticated(new Request("http://localhost"));
        expect("user" in result).toBe(true);
        if ("user" in result) {
            expect(result.user).toEqual(realUser);
            expect(result.user.id).not.toBe("dev-user");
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
        const { authService } = await import("@/lib/api/auth-service");
        const viewer = { id: "user-1", email: "viewer@example.com", role: "business_user" as const };
        vi.mocked(authService.getSession).mockResolvedValue(viewer);

        const result = await mod.requireRole(new Request("http://localhost"), ["admin"]);
        expect("response" in result).toBe(true);
        if ("response" in result) {
            expect((result.response as any).status).toBe(403);
            expect((result.response as any).body.error).toBe("Forbidden");
        }
    });
});
