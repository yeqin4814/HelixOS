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
    BrainCircuit
} from "lucide-react"

import { PersonaGuard } from "@/components/shell/persona-guard"
import { useMarketplace } from "@/components/domain/marketplace/marketplace-context"
import { PageHeader } from "@/components/ui/page-header"
import { AgenticKPIConciergeModal } from "@/components/domain/command-center/agentic-kpi-concierge"

export default function CommandCenterLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const { requests, issues } = useMarketplace()

    // KPI Agent Trigger State & Live Scoring Simulation
    const [isKPIConciergeOpen, setIsKPIConciergeOpen] = useState(false)
    const [liveScore, setLiveScore] = useState(87.4)

    useEffect(() => {
        const interval = setInterval(() => {
            setLiveScore(prev => {
                const change = (Math.random() * 0.4 - 0.15) // Slight upward bias
                let next = prev + change
                if (next > 99.9) next = 99.9
                if (next < 80.0) next = 80.0
                return Number(next.toFixed(1))
            })
        }, 4500)
        return () => clearInterval(interval)
    }, [])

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
                        secondaryTitle="Command Center"
                        description="Executive orchestration of data product health, risk distribution, and generated business value across the enterprise."
                        badge="Enterprise Pulse"
                        badgeVariant="default"
                        icon={LayoutDashboard}
                        className="mb-1"
                    />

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

                        <div className="flex items-center pb-1 pl-4 shrink-0">
                            <div
                                onClick={() => setIsKPIConciergeOpen(true)}
                                className="relative flex items-center gap-2.5 px-3 py-1.5 h-8 glass bg-purple-500/10 text-purple-600 rounded-lg border border-purple-500/20 shadow-sm cursor-pointer hover:bg-purple-500/20 group transition-all"
                            >
                                <div className="flex h-5 w-5 items-center justify-center rounded bg-purple-600 text-white shadow-md shadow-purple-600/20 group-hover:scale-110 transition-transform">
                                    <Activity className="h-3 w-3" />
                                </div>
                                <div className="flex flex-col items-start leading-[1.1] mr-1">
                                    <span className="text-[7px] font-bold uppercase tracking-widest opacity-80 flex items-center gap-1">
                                        KPI Agent <div className="h-1 w-1 rounded-full bg-purple-500 animate-pulse ml-0.5" />
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-[10px] font-bold tracking-tight text-purple-700">Health:</span>
                                        <span className="text-[10px] font-black tracking-tight font-mono text-purple-700">{liveScore.toFixed(1)}</span>
                                        <Info className="h-3 w-3 text-purple-600/50 group-hover:text-purple-600 transition-colors" />
                                    </div>
                                </div>

                                {/* CSS Tooltip attached to parent group */}
                                <div className="absolute top-full right-0 mt-3 w-64 p-3 bg-popover text-popover-foreground border border-border rounded-lg shadow-xl text-[10px] leading-relaxed opacity-0 invisible group-hover:opacity-100 group-hover:visible pointer-events-none transition-all z-50">
                                    <span className="block font-bold mb-1 text-purple-600 tracking-tight">Ecosystem Health</span>
                                    An aggregated real-time metric combining current data product SLA adherence, quality threshold passes, and active enterprise risk exposure. Click to analyze root causes.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <AgenticKPIConciergeModal
                    isOpen={isKPIConciergeOpen}
                    onClose={() => setIsKPIConciergeOpen(false)}
                />

                <div className="px-6 py-1 w-full animate-in fade-in duration-500 pb-20">
                    {children}
                </div>
            </div>
        </PersonaGuard>
    )
}
