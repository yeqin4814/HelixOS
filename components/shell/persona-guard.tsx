"use client"

import React from "react"
import { useAuth, type UserRole } from "@/components/auth-context"
import { ShieldAlert, ArrowLeft, Home, LayoutDashboard, Activity, Store } from "lucide-react"
import Link from "next/link"

interface PersonaGuardProps {
    children: React.ReactNode
    requiredRole?: "admin" | "business_user" | "operations_lead" | "any"
    blockOperationsLead?: boolean
}

/**
 * Dynamic persona metadata for the restricted access screen.
 * Maps the viewer's current role to context-appropriate messaging and navigation.
 */
const PERSONA_CONFIG: Record<UserRole, {
    label: string
    homeHref: string
    homeLabel: string
    homeIcon: React.ElementType
    secondaryHref: string
    secondaryLabel: string
}> = {
    business_user: {
        label: "Business Analyst",
        homeHref: "/marketplace",
        homeLabel: "Return to Marketplace",
        homeIcon: Store,
        secondaryHref: "/",
        secondaryLabel: "Go to Dashboard",
    },
    operations_lead: {
        label: "Operations Lead",
        homeHref: "/triage-hub",
        homeLabel: "Return to Triage Hub",
        homeIcon: Activity,
        secondaryHref: "/observability",
        secondaryLabel: "Go to Observability",
    },
    admin: {
        label: "CDO Admin",
        homeHref: "/command-center",
        homeLabel: "Return to Command Center",
        homeIcon: LayoutDashboard,
        secondaryHref: "/",
        secondaryLabel: "Go to Dashboard",
    },
}

/**
 * Maps the requiredRole prop to a human-readable zone name
 * so the denied screen explains which zone they tried to enter.
 */
function getRestrictedZoneName(requiredRole: PersonaGuardProps["requiredRole"], blockOperationsLead: boolean): string {
    if (blockOperationsLead) return "Business & Governance"
    switch (requiredRole) {
        case "admin": return "Management & Governance"
        case "operations_lead": return "Operations & Infrastructure"
        case "business_user": return "Business Intelligence"
        default: return "this"
    }
}

/**
 * Declarative authorization map (OCP).
 * Maps requiredRole → set of UserRoles that are authorized.
 * To add a new role, extend this map — no control-flow changes needed.
 */
const AUTHORIZATION_MAP: Record<NonNullable<PersonaGuardProps["requiredRole"]>, readonly UserRole[]> = {
    admin: ["admin"],
    operations_lead: ["operations_lead", "admin"],
    business_user: ["business_user"],
    any: ["admin", "business_user", "operations_lead"],
}

export function PersonaGuard({ children, requiredRole = "admin", blockOperationsLead = false }: PersonaGuardProps) {
    const { isAdmin, isOperationsLead, role, isLoading } = useAuth()

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground animate-pulse">Verifying permissions…</p>
            </div>
        )
    }

    const allowedRoles = AUTHORIZATION_MAP[requiredRole] ?? []
    let authorized = allowedRoles.includes(role)

    if (blockOperationsLead && isOperationsLead) {
        authorized = false
    }

    if (!authorized) {
        const config = PERSONA_CONFIG[role] ?? PERSONA_CONFIG.business_user
        const zoneName = getRestrictedZoneName(requiredRole, blockOperationsLead)
        const HomeIcon = config.homeIcon

        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] p-8 text-center animate-in fade-in zoom-in-95 duration-500">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-6 ring-8 ring-destructive/5">
                    <ShieldAlert className="h-10 w-10" />
                </div>

                <h2 className="text-3xl font-heading font-bold tracking-tight text-foreground mb-2">
                    Restricted Access
                </h2>
                <p className="max-w-md text-muted-foreground mb-8">
                    The <strong>{zoneName}</strong> zone is not available to the <strong>{config.label}</strong> persona. Switch your role using the header menu to access this area.
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                    <Link
                        href={config.homeHref}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-md bg-primary text-primary-foreground font-medium shadow-sm hover:bg-primary/90 transition-all active:scale-95"
                    >
                        <HomeIcon className="h-4 w-4" />
                        {config.homeLabel}
                    </Link>
                    <Link
                        href={config.secondaryHref}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-md border border-border bg-background text-foreground font-medium hover:bg-accent transition-all active:scale-95"
                    >
                        <Home className="h-4 w-4" />
                        {config.secondaryLabel}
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
