"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Bot, Activity, Settings2, Target, Layers, GitBranch } from "lucide-react"

const qualityNavItems = [
    { name: "Overview", href: "/quality", icon: LayoutDashboard },
    { name: "Fit Assessment", href: "/quality/fit-assessment", icon: Target },
    { name: "Fit Library", href: "/quality/fit-library", icon: Layers },
    { name: "Lineage", href: "/quality/lineage", icon: GitBranch },
    { name: "Quality Rules", href: "/quality/monitoring", icon: Activity },
    { name: "Configuration & Workflows", href: "/quality/management", icon: Settings2 },
    { name: "Agent Panel", href: "/quality/agents", icon: Bot, badge: 3 },
]

export function QualityNav() {
    const pathname = usePathname()

    return (
        <div className="flex items-center gap-1 border-b border-border transition-all overflow-x-auto no-scrollbar mb-6">
            {qualityNavItems.map((item) => {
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
                        {item.badge && item.badge > 0 && (
                            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded-full bg-primary/15 text-primary">
                                {item.badge}
                            </span>
                        )}
                    </Link>
                )
            })}
        </div>
    )
}
