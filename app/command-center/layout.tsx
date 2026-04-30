"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
    LayoutDashboard,
    Activity,
    CheckCircle2,
    AlertTriangle,
    BarChart3,
    ClipboardList,
    Bot,
    GitBranch,
    Info,
    BrainCircuit,
    Sparkles
} from "lucide-react"

import { PersonaGuard } from "@/components/layout/persona-guard"
import { useMarketplace } from "@/components/features/marketplace/marketplace-context"
import { PageHeader } from "@/components/atomic/page-header"
import { Button } from "@/components/atomic/button"
import { AgenticKPIConciergeModal } from "@/components/features/command-center/agentic-kpi-concierge"

export default function CommandCenterLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const { requests, issues } = useMarketplace()
    const [isConciergeOpen, setIsConciergeOpen] = useState(false)

    const pendingRequests = requests.filter(r => r.status === "PENDING" || r.status === "ESCALATED").length
    const openIssues = issues.filter(i => i.status !== "Resolved").length
    const criticalIssuesCount = issues.filter(i => i.sev === "Sev1" && i.status !== "Resolved").length

    const navItems = [
        { name: "Overview", href: "/command-center", icon: LayoutDashboard },
        { name: "Mission Control", href: "/command-center/mission-control", icon: BrainCircuit, badge: 4, status: "warning" as const },
        {
            name: "Requests",
            href: "/command-center/requests",
            icon: ClipboardList,
            badge: pendingRequests,
            status: requests.some(r => r.status === "ESCALATED")
                ? ("critical" as const)
                : (requests.some(r => r.status === "PENDING") ? ("warning" as const) : undefined)
        },
        { name: "Issues", href: "/command-center/issues", icon: AlertTriangle, badge: openIssues, status: criticalIssuesCount > 0 ? ("critical" as const) : undefined },
        { name: "Scorecard", href: "/command-center/scorecard", icon: BarChart3 },
    ]

    return (
        <PersonaGuard requiredRole="admin">
            <div className="flex flex-col w-full">
                <div className="px-6 pt-4 w-full relative z-20">
                    <PageHeader
                        title="Governance"
                        description="Executive orchestration of data product health, risk distribution, and generated business value across the enterprise."
                        badge="Enterprise Pulse"
                        badgeVariant="default"
                        icon={LayoutDashboard}
                        className="mb-1"
                    />
                </div>

                <div className="px-6 w-full relative z-20">
                    <div className="flex items-center justify-between border-b border-border transition-all">
                        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                            {navItems.map((item) => {
                                const isActive = pathname === item.href
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        target="_self"
                                        className={cn(
                                            "relative flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-all hover:text-primary",
                                            isActive
                                                ? "border-primary text-primary"
                                                : "border-transparent text-muted-foreground"
                                        )}
                                    >
                                        <item.icon aria-hidden="true" className="h-4 w-4" />
                                        {item.name}
                                        {/* Badge indicator for items needing attention */}
                                        {(item.badge || 0) > 0 && (
                                            <span
                                                className={cn(
                                                    "inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded-full",
                                                    item.status === "critical" && "bg-destructive text-white animate-pulse",
                                                    item.status === "warning" && "bg-amber-500 text-white",
                                                    !item.status && "bg-primary/15 text-primary"
                                                )}
                                            >
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                )
                            })}
                        </div>

                        {/* KPI Agent — accessible from all Command Center tabs */}
                        <Button
                            data-testid="kpi-concierge-trigger"
                            onClick={() => setIsConciergeOpen(true)}
                            className="gap-2 shrink-0 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-lg shadow-purple-600/20 text-xs font-bold uppercase tracking-wider"
                        >
                            <Sparkles className="h-4 w-4" />
                            KPI Agent
                        </Button>
                    </div>
                </div>

                <div className="px-6 py-1 w-full animate-in fade-in duration-500 pb-20">
                    {children}
                </div>
            </div>

            <AgenticKPIConciergeModal
                isOpen={isConciergeOpen}
                onClose={() => setIsConciergeOpen(false)}
            />
        </PersonaGuard>
    )
}
