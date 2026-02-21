"use client"

import React from "react"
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
    GitBranch
} from "lucide-react"

import { PersonaGuard } from "@/components/shell/persona-guard"
import { useMarketplace } from "@/components/domain/marketplace/marketplace-context"
import { PageHeader } from "@/components/ui/page-header"

export default function CommandCenterLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const { requests, issues } = useMarketplace()

    const pendingRequests = requests.filter(r => r.status === "PENDING" || r.status === "ESCALATED").length
    const openIssues = issues.filter(i => i.status !== "Resolved").length
    const criticalIssuesCount = issues.filter(i => i.sev === "Sev1" && i.status !== "Resolved").length

    const navItems = [
        { name: "Overview", href: "/command-center", icon: LayoutDashboard },
        { name: "Quality", href: "/command-center/quality", icon: CheckCircle2, badge: 3, status: "warning" as const },
        { name: "Lineage", href: "/command-center/lineage", icon: GitBranch },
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
        { name: "Agent Panel", href: "/command-center/agent-control", icon: Bot, badge: 4, status: "warning" as const },
    ]

    return (
        <PersonaGuard requiredRole="admin">
            <div className="flex flex-col w-full">
                <div className="px-6 pt-4 w-full">
                    <PageHeader
                        title="Governance Command Center"
                        description="Executive overview of data governance, risk, and value."
                        icon={LayoutDashboard}
                        className="mb-1"
                    />

                    <div className="flex items-center gap-1 border-b border-border transition-all overflow-x-auto no-scrollbar">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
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
                </div>

                <div className="px-6 py-1 w-full animate-in fade-in duration-500 pb-20">
                    {children}
                </div>
            </div>
        </PersonaGuard>
    )
}
