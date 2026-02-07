"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
    Activity,
    CheckCircle2,
    ShieldCheck,
    Search
} from "lucide-react"

const navItems = [
    { name: "Rules & Overview", href: "/quality", icon: ShieldCheck },
    { name: "Continuous Monitoring", href: "/quality/monitoring", icon: Activity },
    { name: "Quality Management", href: "/quality/management", icon: Search },
]

import { PersonaGuard } from "@/components/shell/persona-guard"

export default function QualityLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()

    return (
        <PersonaGuard>
            <div className="flex flex-col gap-6 p-8">
                <div className="flex flex-col gap-2">
                    <h1 className="font-heading text-3xl font-bold tracking-tight">Quality Center</h1>
                    <p className="text-muted-foreground">Operational data quality management and pipeline observability.</p>
                </div>

                <div className="flex items-center gap-1 border-b border-border transition-all">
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
