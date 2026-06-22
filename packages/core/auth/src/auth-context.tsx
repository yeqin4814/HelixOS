"use client"

import React, { createContext, useContext } from "react"
import { authClient } from "@/lib/auth-client"

export type UserRole = "admin" | "business_user" | "operations_lead" | "cdo" | "scientist" | "medtech_user" | "pv_admin"

interface AuthContextType {
    role: UserRole
    isAdmin: boolean
    isBusinessUser: boolean
    isOperationsLead: boolean
    isCDO: boolean
    isScientist: boolean
    isMedTechUser: boolean
    isPVScientist: boolean
    setRole: (role: UserRole) => Promise<void>
    isLoading: boolean
    user: typeof authClient.$Infer.Session.user | null
    logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

import { DemoRoleProvider, useDemoRole } from "../../../../components/auth/demo-role-context"
import { SessionLockProvider, useSessionLock } from "../../../../components/auth/session-lock-context"

/**
 * Pure function to resolve the current user role based on session and demo overrides (OCP)
 */
export function resolveUserRole(
    session: typeof authClient.$Infer.Session | null | undefined,
    demoRole: UserRole | null,
    isError: boolean = false
): UserRole {
    void isError
    if (demoRole) return demoRole

    const userRole = (session?.user?.role || "").toLowerCase()
    if (userRole === "admin" || userRole === "management_user") return "admin"
    if (userRole === "operations_lead" || userRole === "ops") return "operations_lead"
    if (userRole === "business_user" || userRole === "user") return "business_user"
    if (userRole === "cdo" || userRole === "chief_data_officer") return "cdo"
    if (userRole === "scientist" || userRole === "scientific") return "scientist"
    if (userRole === "medtech" || userRole === "medtech_user") return "medtech_user"
    if (userRole === "pv_admin" || userRole === "pv_reviewer" || userRole === "pv_read_only") return "pv_admin"

    // Fallback logic for demo/errors
    // Default to 'admin' (Management) as requested.
    return "admin"
}

function AuthFacade({ children }: { children: React.ReactNode }) {
    const { data: session, isPending, error } = authClient.useSession()
    const { demoRole, isHydrated, updateDemoRole } = useDemoRole()
    useSessionLock()

    const isError = !!error
    const effectiveUser = session?.user || (isError ? { role: "admin", email: "demo@helix.os" } : null)

    const currentRole = resolveUserRole(session, demoRole, isError)
    const isAdmin = currentRole === "admin"
    const isOperationsLead = currentRole === "operations_lead"
    const isCDO = currentRole === "cdo"
    const isBusinessUser = currentRole === "business_user"
    const isScientist = currentRole === "scientist"
    const isMedTechUser = currentRole === "medtech_user"
    const isPVScientist = currentRole === "pv_admin"

    const setRole = async (targetRole: UserRole) => {
        updateDemoRole(targetRole)
        try {
            let email = "user@helix.os"
            if (targetRole === "admin") email = "admin@helix.os"
            else if (targetRole === "operations_lead") email = "ops@helix.os"
            else if (targetRole === "cdo") email = "cdo@helix.os"
            else if (targetRole === "scientist") email = "scientist@helix.os"
            else if (targetRole === "medtech_user") email = "medtech@helix.os"
            else if (targetRole === "pv_admin") email = "pvadmin@helix.os"

            await authClient.signIn.email({
                email,
                password: process.env.NEXT_PUBLIC_DEMO_PASSWORD || "",
            })
        } catch (err) {
            console.warn("Server-side role switch failed (Expected on Vercel), using local override:", err)
        }
    }

    const logout = async () => {
        updateDemoRole(null)
        sessionStorage.removeItem("helix_session_unlocked")
        localStorage.removeItem("helix_session_unlocked")
        document.cookie = "helix_session_unlocked=; Path=/; Max-Age=0; SameSite=Lax"

        try {
            await authClient.signOut()
        } finally {
            window.location.href = "/"
        }
    }

    return (
        <AuthContext.Provider value={{
            role: currentRole,
            isAdmin,
            isBusinessUser,
            isOperationsLead,
            isCDO,
            isScientist,
            isMedTechUser,
            isPVScientist,
            setRole,
            isLoading: (!isHydrated) || (isPending && !isError && !demoRole),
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
