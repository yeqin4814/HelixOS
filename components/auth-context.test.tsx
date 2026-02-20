import { describe, it, expect } from "vitest"
import { resolveUserRole, UserRole } from "./auth-context"

describe("resolveUserRole", () => {
    const mockSession = (role: string | null) => ({
        user: { role, email: "test@example.com", name: "Test User", id: "1" },
        expires: new Date().toISOString()
    }) as any

    it("should prioritize demoRole over session role", () => {
        const result = resolveUserRole(mockSession("business_user"), "admin" as UserRole)
        expect(result).toBe("admin")
    })

    it("should use session role if no demoRole exists", () => {
        const result = resolveUserRole(mockSession("business_user"), null)
        expect(result).toBe("business_user")
    })

    it("should return admin if session is admin", () => {
        const result = resolveUserRole(mockSession("admin"), null)
        expect(result).toBe("admin")
    })

    it("should fallback to admin on error", () => {
        const result = resolveUserRole(null, null, true)
        expect(result).toBe("admin")
    })

    it("should fallback to business_user if no session exists", () => {
        const result = resolveUserRole(null, null)
        expect(result).toBe("business_user")
    })

    it("should default to business_user for established sessions if not admin", () => {
        const result = resolveUserRole(mockSession(null), null)
        expect(result).toBe("business_user")
    })
})
