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
    Bot
} from "lucide-react"

const navItems = [
    { name: "Overview", href: "/command-center", icon: LayoutDashboard },
    { name: "Monitoring", href: "/command-center/monitoring", icon: Activity },
    { name: "Quality", href: "/command-center/quality", icon: CheckCircle2 },
    { name: "Requests", href: "/command-center/requests", icon: ClipboardList },
    { name: "Issues", href: "/command-center/issues", icon: AlertTriangle },
    { name: "Scorecard", href: "/command-center/scorecard", icon: BarChart3 },
    { name: "Agent Control", href: "/command-center/agent-control", icon: Bot },
]

import { PersonaGuard } from "@/components/shell/persona-guard"

export default function CommandCenterLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()

    return (
        <PersonaGuard>
            <div className="flex flex-col gap-6 p-8">
                <div className="flex flex-col gap-2">
                    <h1 className="font-heading text-3xl font-bold tracking-tight">Governance Command Center</h1>
                    <p className="text-muted-foreground">Executive overview of data governance, risk, and value.</p>
                </div>

                <div className="flex items-center gap-1 border-b border-border transition-all overflow-x-auto no-scrollbar">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-all hover:text-primary",
                                    isActive
                                        ? "border-primary text-primary"
                                        : "border-transparent text-muted-foreground"
                                )}
                            >
                                <item.icon className="h-4 w-4" />
                                {item.name}
                            </Link>
                        )
                    })}
                </div>

                <div className="animate-in fade-in duration-500">
                    {children}
                </div>
            </div>
        </PersonaGuard>
    )
}
