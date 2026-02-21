"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { authClient } from "@/lib/auth-client"

export type UserRole = "admin" | "business_user" | "operations_lead"

interface AuthContextType {
    role: "admin" | "business_user" | "operations_lead"
    isAdmin: boolean
    isBusinessUser: boolean
    isOperationsLead: boolean
    setRole: (role: "admin" | "business_user" | "operations_lead") => Promise<void>
    isLoading: boolean
    user: typeof authClient.$Infer.Session.user | null
    logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

import { DemoRoleProvider, useDemoRole } from "./auth/demo-role-context"
import { SessionLockProvider, useSessionLock } from "./auth/session-lock-context"

/**
 * Pure function to resolve the current user role based on session and demo overrides (OCP)
 */
export function resolveUserRole(
    session: typeof authClient.$Infer.Session | null | undefined,
    demoRole: UserRole | null,
    isError: boolean = false
): UserRole {
    if (demoRole) return demoRole

    const userRole = session?.user?.role
    if (userRole === "admin") return "admin"
    if (userRole === "operations_lead") return "operations_lead"
    if (userRole === "business_user") return "business_user"

    // Fallback logic for demo/errors
    // Default to 'business_user' for guests and established sessions that aren't admin.
    if (isError) return "admin"
    return "business_user"
}

function AuthFacade({ children }: { children: React.ReactNode }) {
    const { data: session, isPending, error } = authClient.useSession()
    const { demoRole, updateDemoRole } = useDemoRole()
    const { isLocked, unlock } = useSessionLock()

    const isError = !!error
    const effectiveUser = session?.user || (isError ? { role: "admin", email: "demo@helix.os" } : null)

    const currentRole = resolveUserRole(session, demoRole, isError)
    const isAdmin = currentRole === "admin"
    const isOperationsLead = currentRole === "operations_lead"
    const isBusinessUser = !isAdmin && !isOperationsLead

    const setRole = async (targetRole: UserRole) => {
        updateDemoRole(targetRole)
        try {
            await authClient.signIn.email({
                email: targetRole === "admin" ? "admin@helix.os" : targetRole === "operations_lead" ? "ops@helix.os" : "user@helix.os",
                password: "HelixOS2026",
            })
        } catch (err) {
            console.warn("Server-side role switch failed (Expected on Vercel), using local override:", err)
        }
    }

    const logout = async () => {
        updateDemoRole(null)
        localStorage.removeItem("helix_session_unlocked")
        // Logic to trigger re-lock can be handled here or via a global state change
        window.location.reload() // Simplest way to re-lock for demo
        await authClient.signOut()
    }

    return (
        <AuthContext.Provider value={{
            role: currentRole as any,
            isAdmin,
            isBusinessUser,
            isOperationsLead,
            setRole,
            isLoading: isPending && !isError,
            user: effectiveUser as AuthContextType["user"],
            logout
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    return (
        <DemoRoleProvider>
            <SessionLockProvider>
                <AuthFacade>
                    {children}
                </AuthFacade>
            </SessionLockProvider>
        </DemoRoleProvider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider")
    }
    return context
}
