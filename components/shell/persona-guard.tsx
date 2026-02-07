"use client"

import React from "react"
import { useAuth } from "@/components/auth-context"
import { ShieldAlert, LogOut, ArrowLeft } from "lucide-react"
import Link from "next/link"

interface PersonaGuardProps {
    children: React.ReactNode
    requiredRole?: "admin" | "business_user"
}

export function PersonaGuard({ children, requiredRole = "admin" }: PersonaGuardProps) {
    const { isAdmin, role, isLoading } = useAuth()

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground animate-pulse">Verifying permissions...</p>
            </div>
        )
    }

    const authorized = requiredRole === "admin" ? isAdmin : role === requiredRole

    if (!authorized) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] p-8 text-center animate-in fade-in zoom-in-95 duration-500">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-6 ring-8 ring-destructive/5">
                    <ShieldAlert className="h-10 w-10" />
                </div>

                <h2 className="text-3xl font-heading font-bold tracking-tight text-foreground mb-2">
                    Restricted Access
                </h2>
                <p className="max-w-md text-muted-foreground mb-8">
                    This area is restricted to the **Management Team**. Your current persona (**Business User**) does not have the required permissions to view this protocol.
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                    <Link
                        href="/marketplace"
                        className="flex items-center gap-2 px-6 py-2.5 rounded-md bg-primary text-primary-foreground font-medium shadow-sm hover:bg-primary/90 transition-all active:scale-95"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Return to Marketplace
                    </Link>
                    <Link
                        href="/"
                        className="flex items-center gap-2 px-6 py-2.5 rounded-md border border-border bg-background text-foreground font-medium hover:bg-accent transition-all active:scale-95"
                    >
                        Go to Dashboard
                    </Link>
                </div>

                <p className="mt-12 text-xs text-muted-foreground uppercase tracking-widest font-semibold flex items-center gap-2">
                    <span className="h-px w-8 bg-border" />
                    Helix OS Governance Engine
                    <span className="h-px w-8 bg-border" />
                </p>
            </div>
        )
    }

    return <>{children}</>
}
