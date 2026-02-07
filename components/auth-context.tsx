"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { authClient } from "@/lib/auth-client"

export type UserRole = "admin" | "business_user"

interface AuthContextType {
    role: "admin" | "business_user"
    isAdmin: boolean
    isBusinessUser: boolean
    setRole: (role: "admin" | "business_user") => Promise<void>
    isLoading: boolean
    user: typeof authClient.$Infer.Session.user | null
    logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const { data: session, isPending, error } = authClient.useSession()

    // Demo Role Override for Vercel (DB-less environments)
    const [demoRole, setDemoRole] = useState<UserRole | null>(null)

    useEffect(() => {
        const saved = localStorage.getItem("helix_demo_role") as UserRole
        if (saved) setDemoRole(saved)
    }, [])

    // Derived state
    // If error occurs (e.g. Vercel SQLite fail), fail open to Admin for Demo purposes
    const isError = !!error
    const effectiveUser = session?.user || (isError ? { role: "admin", email: "demo@helix.os" } : null)

    // Role logic - prioritize demoRole for local testing/vercel demo
    const currentRole = demoRole || (effectiveUser?.role === "admin" ? "admin" : (effectiveUser ? "business_user" : "admin"))

    const isAdmin = currentRole === "admin"
    const isBusinessUser = !isAdmin

    const setRole = async (targetRole: "admin" | "business_user") => {
        // Optimistically set demo role for Vercel demo
        setDemoRole(targetRole)
        localStorage.setItem("helix_demo_role", targetRole)

        try {
            if (targetRole === "admin") {
                await authClient.signIn.email({
                    email: "admin@helix.os",
                    password: "password123",
                })
            } else {
                await authClient.signIn.email({
                    email: "user@helix.os",
                    password: "password123",
                })
            }
        } catch (err) {
            console.warn("Server-side role switch failed (Expected on Vercel), using local override:", err)
        }
    }

    const logout = async () => {
        setDemoRole(null)
        localStorage.removeItem("helix_demo_role")
        await authClient.signOut()
    }

    return (
        <AuthContext.Provider value={{
            role: currentRole,
            isAdmin,
            isBusinessUser,
            setRole,
            isLoading: isPending && !isError, // Stop loading if error
            user: (effectiveUser || { role: currentRole }) as any,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider")
    }
    return context
}
