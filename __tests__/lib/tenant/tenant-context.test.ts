import { describe, it, expect } from "vitest";
import { TenantContext, withTenant } from "@/lib/tenant/context";
import { TenantFilter } from "@/lib/tenant/filter";
import {
    InvalidTenantError,
    TenantContextError,
} from "@/lib/tenant/errors";

describe("TenantContext", () => {
    describe("creation", () => {
        it("can be created with a tenantId", () => {
            const ctx = new TenantContext("acme-corp");
            expect(ctx.tenantId).toBe("acme-corp");
        });

        it("validates tenantId is non-empty", () => {
            expect(() => new TenantContext("")).toThrow(InvalidTenantError);
        });

        it("validates tenantId is alphanumeric + hyphens only", () => {
            expect(() => new TenantContext("acme corp")).toThrow(InvalidTenantError);
            expect(() => new TenantContext("acme@corp")).toThrow(InvalidTenantError);
            expect(() => new TenantContext("acme/corp")).toThrow(InvalidTenantError);
            // Valid formats
            expect(() => new TenantContext("acme-corp")).not.toThrow();
            expect(() => new TenantContext("tenant123")).not.toThrow();
            expect(() => new TenantContext("a")).not.toThrow();
        });
    });

    describe("current()", () => {
        it("returns default tenant when none set", () => {
            const current = TenantContext.current();
            expect(current.tenantId).toBe("default");
        });

        it("returns active tenant inside withTenant scope", async () => {
            await withTenant("acme-corp", async () => {
                const current = TenantContext.current();
                expect(current.tenantId).toBe("acme-corp");
            });
        });

        it("restores previous context after withTenant completes", async () => {
            const before = TenantContext.current();
            await withTenant("acme-corp", async () => {
                expect(TenantContext.current().tenantId).toBe("acme-corp");
            });
            expect(TenantContext.current().tenantId).toBe(before.tenantId);
        });
    });

    describe("withTenant()", () => {
        it("runs fn in tenant scope and returns its result", async () => {
            const result = await withTenant("acme-corp", async () => {
                return `hello from ${TenantContext.current().tenantId}`;
            });
            expect(result).toBe("hello from acme-corp");
        });

        it("throws on nested tenant contexts (no re-entrant switching)", async () => {
            await expect(
                withTenant("tenant-a", async () => {
                    await withTenant("tenant-b", async () => {
                        // should not reach here
                    });
                })
            ).rejects.toThrow(TenantContextError);
        });

        it("validates tenantId format", async () => {
            await expect(
                withTenant("", async () => {})
            ).rejects.toThrow(InvalidTenantError);
        });
    });
});

describe("TenantFilter", () => {
    it("adds WHERE tenant_id = ? to a simple query", () => {
        const result = TenantFilter.apply(
            "SELECT * FROM users",
            "acme-corp"
        );
        expect(result.sql).toBe(
            "SELECT * FROM users WHERE tenant_id = ?"
        );
        expect(result.args).toEqual(["acme-corp"]);
    });

    it("adds AND tenant_id = ? when WHERE already exists", () => {
        const result = TenantFilter.apply(
            "SELECT * FROM users WHERE active = 1",
            "acme-corp"
        );
        expect(result.sql).toBe(
            "SELECT * FROM users WHERE active = 1 AND tenant_id = ?"
        );
        expect(result.args).toEqual(["acme-corp"]);
    });

    it("preserves existing args", () => {
        const result = TenantFilter.apply(
            "SELECT * FROM users WHERE name = ?",
            "acme-corp",
            ["Alice"]
        );
        expect(result.sql).toBe(
            "SELECT * FROM users WHERE name = ? AND tenant_id = ?"
        );
        expect(result.args).toEqual(["Alice", "acme-corp"]);
    });

    it("handles case-insensitive WHERE detection", () => {
        const result = TenantFilter.apply(
            "SELECT * FROM users where active = 1",
            "acme-corp"
        );
        expect(result.sql).toContain("AND tenant_id = ?");
    });
});
