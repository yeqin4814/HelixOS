"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { useState } from "react"
import {
    LayoutDashboard,
    ShoppingCart,
    ShieldCheck,
    Activity,
    Box,
    UserCircle,
    ChevronLeft,
    ChevronRight,
    Settings,
    LogOut,
    Bell,
    Layers,
    Database,
    Cpu,
    Target
} from "lucide-react"
import { useAuth } from "@/components/auth-context"
import { useSidebar } from "./sidebar-context"
import { cn } from "@/lib/utils"
import { useTheme } from "next-themes"

import { NAVIGATION_ITEMS } from "./sidebar-config"
import { filterNavigation } from "./sidebar-logic"
import pkg from "../../package.json"

export function Sidebar() {
    const pathname = usePathname()
    const { isBusinessUser, isAdmin, isOperationsLead, logout, user } = useAuth()
    const { isCollapsed, toggleSidebar, isMobile } = useSidebar()
    const { theme } = useTheme()
    const [showOperations, setShowOperations] = useState(false)

    // Use centralized filtered navigation logic
    const navItems = filterNavigation(NAVIGATION_ITEMS, isBusinessUser, isOperationsLead, showOperations)

    return (
        <aside className={cn(
            "fixed inset-y-0 left-0 z-50 flex flex-col border-r transition-all duration-300 ease-in-out",
            "backdrop-blur-xl shadow-2xl overflow-hidden",
            isCollapsed ? "w-16" : "w-64",
            isMobile && isCollapsed && "-translate-x-full",
            // Premium Theme-aware backgrounds
            theme === "dark"
                ? (isAdmin ? "bg-slate-950/95 border-white/5 text-slate-200" : isOperationsLead ? "bg-[#0f0301]/98 border-red-500/10 text-orange-50" : "bg-[#010810]/98 border-blue-500/10 text-white")
                : (isAdmin ? "bg-slate-900 border-slate-800 text-slate-100" : isOperationsLead ? "bg-[#2a0802] border-red-900/20 text-orange-50" : "bg-white border-slate-200 text-slate-900")
        )}>
            <div className={cn(
                "flex h-20 items-center border-b transition-all duration-300",
                theme === "dark" ? "border-white/5" : "border-slate-200/50",
                isCollapsed ? "justify-center px-0" : "px-4"
            )}>
                <div className="flex items-center gap-3 overflow-hidden">




                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-lg shadow-primary/20 p-1.5 overflow-hidden transition-transform duration-300">
                        <img src="/zs-logo.svg" alt="ZS" className="h-full w-full object-contain" />
                    </div>
                    {!isCollapsed && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex flex-col"
                        >
                            <span className="font-heading font-black tracking-tighter text-lg leading-none">HELIX OS</span>
                            <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-primary/80 mt-1">Unified Data AI Platform</span>
                        </motion.div>
                    )}
                </div>
            </div>

            {/* Navigation Section */}
            <nav className="flex-1 space-y-0.5 px-3 py-4 overflow-y-auto no-scrollbar">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                    const Icon = item.icon
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            target="_self"
                            className={cn(
                                "group relative flex items-center gap-3 rounded-lg px-3 py-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                                isActive
                                    ? (isOperationsLead ? "bg-black/20 text-white shadow-inner" : "bg-primary text-white shadow-lg shadow-primary/20 glow-primary")
                                    : (isOperationsLead ? "hover:bg-white/10 text-white/70 hover:text-white" : "hover:bg-white/5 text-muted-foreground hover:text-white")
                            )}
                        >
                            <Icon aria-hidden="true" className={cn("h-5 w-5 shrink-0 transition-transform", !isActive && "group-hover:scale-110")} />
                            {!isCollapsed && (
                                <span className={cn(
                                    "text-sm tracking-tight",
                                    isOperationsLead ? "font-black tracking-wide" : "font-bold"
                                )}>
                                    {item.name}
                                </span>
                            )}
                            {isActive && !isCollapsed && (
                                <motion.div
                                    layoutId="active-pill"
                                    className="absolute right-2 h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_white]"
                                />
                            )}
                        </Link>
                    )
                })}

                {isAdmin && !isCollapsed && (
                    <div className={cn(
                        "pt-2 mt-2 px-3 border-t",
                        theme === "dark" ? "border-white/5" : "border-slate-200/50"
                    )}>
                        <button
                            onClick={() => setShowOperations(!showOperations)}
                            className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-[#a8b8d8] hover:text-white transition-colors w-full p-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10"
                        >
                            <Settings className="h-3 w-3" />
                            {showOperations ? "Hide Operations Menu" : "Show Operations Menu"}
                        </button>
                    </div>
                )}
            </nav>

            {/* User / Footer Section */}
            <div className={cn(
                "mt-auto border-t p-3",
                theme === "dark" ? "border-white/5" : "border-slate-200/50"
            )}>
                <div className={cn(
                    "flex items-center gap-3 rounded-2xl p-2 transition-all",
                    !isCollapsed && "bg-white/5 border border-white/5"
                )}>
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800 border border-white/10 text-slate-400">
                        <UserCircle className="h-6 w-6" />
                    </div>
                    {!isCollapsed && (
                        <div className="flex flex-1 flex-col overflow-hidden">
                            <span className="truncate text-xs font-bold text-white">{user?.name || (isAdmin ? "Governance Lead" : isOperationsLead ? "Operations Lead" : "Commercial Lead")}</span>
                            <span className="truncate text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{isAdmin ? "Management" : isOperationsLead ? "Operations" : "Business"}</span>
                        </div>
                    )}
                    {!isCollapsed && (
                        <button
                            onClick={logout}
                            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-500 hover:text-white transition-colors outline-none focus-visible:ring-2 focus-visible:ring-white/20"
                            aria-label="Sign out"
                        >
                            <LogOut className="h-4 w-4" />
                        </button>
                    )}
                </div>
                {!isCollapsed && (
                    <div className="mt-2 px-2 flex items-center justify-between text-[10px] uppercase tracking-widest font-bold text-white/20">
                        <span>Helix OS</span>
                        <span>v{pkg.version}</span>
                    </div>
                )}
            </div>

            {/* Collapse Toggle */}
            <button
                onClick={toggleSidebar}
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                className={cn(
                    "absolute -right-3 top-[68px] flex h-6 w-6 items-center justify-center rounded-full border transition-all shadow-xl z-[60]",
                    theme === "dark" ? "bg-slate-900 border-white/10 text-slate-400 hover:text-white" : "bg-white border-slate-200 text-slate-600 hover:text-primary"
                )}
            >
                {isCollapsed ? <ChevronRight className="h-3 w-3" aria-hidden="true" /> : <ChevronLeft className="h-3 w-3" aria-hidden="true" />}
            </button>
        </aside>
    )
}
