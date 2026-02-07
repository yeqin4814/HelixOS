"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Store, ShieldCheck, Activity, Settings, Hexagon, BrainCircuit } from "lucide-react"
import { cn } from "@/lib/utils"
import Image from "next/image"



import { useAuth } from "@/components/auth-context"
import { filterNavigation, NavigationItem } from "./sidebar-logic"

export function Sidebar() {
    const pathname = usePathname()
    const { isBusinessUser } = useAuth()

    const navigation: NavigationItem[] = [
        { name: "Command Center", href: "/command-center", icon: LayoutDashboard, restricted: true },
        { name: "Marketplace", href: "/marketplace", icon: Store, restricted: false },
        { name: "Policy Center", href: "/policies", icon: ShieldCheck, restricted: true },
        { name: "Quality Center", href: "/quality", icon: Activity, restricted: true },
        { name: "AI Registry", href: "/ai-registry", icon: BrainCircuit, restricted: false },
    ]

    const filteredNav = filterNavigation(navigation, isBusinessUser)

    return (
        <aside className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r transition-all duration-300 ease-in-out",
            // Management / Default Theme
            !isBusinessUser && "bg-sidebar border-sidebar-border text-sidebar-foreground",
            // Business User Theme (Novartis Blue)
            isBusinessUser && "bg-[#006A9E] border-[#005a87] text-white"
        )}>
            {/* Brand Header */}
            <div className={cn(
                "flex h-16 items-center gap-3 border-b px-6 font-heading text-lg font-bold tracking-tight transition-colors",
                isBusinessUser ? "border-blue-900/30 text-white" : "border-sidebar-border text-sidebar-primary-foreground"
            )}>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white p-1 shadow-sm">
                    <Image
                        src="/zs-logo.svg"
                        alt="ZS"
                        width={24}
                        height={24}
                        className="h-full w-full object-contain"
                    />
                </div>
                <div className="flex flex-col leading-none">
                    <span>Helix OS</span>
                </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 space-y-1 px-3 py-4">
                {filteredNav.map((item) => {
                    const isActive = pathname.startsWith(item.href)

                    // Dynamic classes based on persona
                    const businessActiveClasses = "bg-white/10 text-white shadow-sm ring-1 ring-white/20"
                    const businessInactiveClasses = "text-white/70 hover:bg-white/5 hover:text-white"

                    const defaultActiveClasses = "bg-sidebar-accent text-sidebar-accent-foreground"
                    const defaultInactiveClasses = "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"

                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all duration-200",
                                isBusinessUser
                                    ? (isActive ? businessActiveClasses : businessInactiveClasses)
                                    : (isActive ? defaultActiveClasses : defaultInactiveClasses)
                            )}
                        >
                            <item.icon
                                className={cn(
                                    "h-5 w-5 shrink-0 transition-colors",
                                    isBusinessUser
                                        ? (isActive ? "text-white" : "text-white/50 group-hover:text-white")
                                        : (isActive ? "text-sidebar-primary" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground")
                                )}
                            />
                            {item.name}
                        </Link>
                    )
                })}
            </nav>

            {/* Footer / Settings */}
            <div className={cn(
                "border-t p-4 transition-colors",
                isBusinessUser ? "border-white/10" : "border-sidebar-border"
            )}>
                <button className={cn(
                    "group flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isBusinessUser
                        ? "text-white/70 hover:bg-white/5 hover:text-white"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                )}>
                    <Settings className={cn(
                        "h-5 w-5 transition-colors",
                        isBusinessUser
                            ? "text-white/50 group-hover:text-white"
                            : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground"
                    )} />
                    Settings
                </button>
            </div>
        </aside>
    )
}
