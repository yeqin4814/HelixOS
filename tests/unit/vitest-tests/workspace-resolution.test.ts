import { describe, expect, it } from "vitest";

import {
    resolveCreatorPrincipal,
    resolvePrincipalFromAuthUser,
    resolveVerifierPrincipal,
    resolveWorkspaceFromAuth,
    resolveWorkspaceIdFromAuthUser,
    resolveWorkspaceIdFromPrincipal,
} from "@/lib/api/workspace-resolution";

describe("workspace resolution", () => {
    it("normalizes principal from id or email", () => {
        expect(resolvePrincipalFromAuthUser({ id: "  User-1  " })).toBe("user-1");
        expect(resolvePrincipalFromAuthUser({ email: "  USER@Example.COM " })).toBe("user@example.com");
    });

    it("falls back to unknown principal", () => {
        expect(resolvePrincipalFromAuthUser({})).toBe("unknown");
    });

    it("builds workspace id from principal", () => {
        expect(resolveWorkspaceIdFromPrincipal("user-1")).toBe("helix-user-user-1");
    });

    it("resolves workspace and principal with role", () => {
        expect(resolveWorkspaceFromAuth({ id: "User-1" }, "creator")).toEqual({
            workspaceId: "helix-user-user-1",
            principalId: "user-1",
            role: "creator",
        });

        expect(resolveWorkspaceFromAuth({ email: "user@example.com" }, "verifier")).toEqual({
            workspaceId: "helix-user-user@example.com",
            principalId: "user@example.com",
            role: "verifier",
        });
    });

    it("provides compatibility helpers", () => {
        const user = { id: "User-1" };
        expect(resolveWorkspaceIdFromAuthUser(user)).toBe("helix-user-user-1");
        expect(resolveCreatorPrincipal(user)).toBe("user-1");
        expect(resolveVerifierPrincipal(user)).toBe("user-1");
    });
});
