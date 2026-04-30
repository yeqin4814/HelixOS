"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { useState, useMemo } from "react"
import {
    LayoutDashboard,
    ChevronLeft,
    ChevronRight,
    LogOut,
    UserCircle,
    ChevronDown,
    Lock,
    Settings,
    Circle,
    PanelLeft,
    PanelLeftClose
} from "lucide-react"
import { useAuth } from "@helix/auth"
import { useSidebar } from "./sidebar-context"
import { cn } from "@/lib/utils"
import { useTheme } from "next-themes"

import { NAVIGATION_ITEMS } from "./sidebar-config"
import { filterNavigation, NavigationItem } from "./sidebar-logic"
import pkg from "../../../../package.json"

export function Sidebar() {
    const pathname = usePathname()
    const router = useRouter()
    const { isAdmin, isOperationsLead, isBusinessUser, isCDO, isScientist, isMedTechUser, logout, user } = useAuth()
    const { isCollapsed, toggleSidebar, isMobile } = useSidebar()
    const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({})

    const [showOperations, setShowOperations] = useState(false)

    // Use centralized filtered navigation logic
    const navItems = useMemo(() => 
        filterNavigation(NAVIGATION_ITEMS, isBusinessUser, isOperationsLead, showOperations, isScientist, isMedTechUser),
        [isBusinessUser, isOperationsLead, showOperations, isScientist, isMedTechUser]
    )

    // Group items by section
    const sections = useMemo(() => {
        const groups: Record<string, NavigationItem[]> = {
            "Discover": [],
            "Workspace": [],
            "Admin": []
        }
        navItems.forEach(item => {
            const section = item.section || "Discover"
            if (!groups[section]) groups[section] = []
            groups[section].push(item)
        })
        return groups
    }, [navItems])

    const toggleGroup = (name: string) => {
        setExpandedGroups(prev => ({
            ...prev,
            [name]: !prev[name]
        }))
    }

        const SectionToggle = (sectionName: string) => {
            if (sectionName !== "Workspace" || !isAdmin || isCollapsed) return null;

        return (
                    <div className="mx-2 mt-4 px-2 pb-2">
                        <button
                            onClick={() => setShowOperations(!showOperations)}
                            className={cn(
                                "w-full flex items-center justify-between p-3 rounded-xl transition-all duration-500 group",
                                showOperations 
                                    ? "bg-primary shadow-lg shadow-primary/30 ring-1 ring-primary/50 text-white" 
                                    : "bg-muted/30 border border-transparent text-muted-foreground hover:bg-primary/5 hover:text-primary hover:border-primary/20"
                            )}
                        >
                            <div className="flex flex-col items-start">
                                <span className={cn(
                                    "text-[10px] font-black uppercase tracking-widest leading-tight transition-opacity",
                                    showOperations ? "opacity-70" : "opacity-40"
                                )}>Workspace</span>
                                <span className="text-[11px] font-bold leading-tight">
                                    {showOperations ? "Hide Ops Menu" : "Show Ops Menu"}
                                </span>
                            </div>
                            <div
                                className={cn(
                                    "relative inline-flex h-4 w-7 items-center rounded-full transition-all duration-300",
                                    showOperations ? "bg-white/20" : "bg-muted-foreground/30 group-hover:bg-primary/20"
                                )}
                            >
                                <span
                                    className={cn(
                                        "inline-block h-2.5 w-2.5 transform rounded-full bg-white transition-transform duration-300 shadow-sm",
                                        showOperations ? "translate-x-3.5" : "translate-x-1"
                                    )}
                                />
                            </div>
                        </button>
                    </div>
        )
    }


    const [isHovered, setIsHovered] = useState(false)
    const effectivelyCollapsed = isCollapsed && !isHovered

    return (
        <aside
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={cn(
                "fixed inset-y-0 left-0 z-50 flex flex-col border-r transition-all duration-500 ease-in-out",
                "backdrop-blur-xl bg-white/5 dark:bg-black/20 border-white/10 shadow-2xl",
                effectivelyCollapsed ? "w-20" : "w-64",
                isMobile && effectivelyCollapsed && "-translate-x-full"
            )}
        >
            {/* Minimal Brand Header - Consolidated Top Row */}
            <div className={cn(
                "flex items-center transition-all duration-300 border-b border-black/10 dark:border-white/5",
                effectivelyCollapsed ? "flex-col pt-2 pb-6" : "h-16 px-0"
            )}>
                {/* Toggle Button */}
                <button
                    onClick={toggleSidebar}
                    className={cn(
                        "h-12 w-12 flex items-center justify-center transition-all duration-300 z-50",
                        "hover:bg-slate-200 dark:hover:bg-slate-800/50 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                    )}
                    aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                    {isCollapsed ? <PanelLeft className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
                </button>

                {/* Logo & Brand Info */}
                <div className={cn(
                    "flex items-center gap-3 transition-all duration-300",
                    effectivelyCollapsed ? "flex-col mt-2" : "flex-row ml-1"
                )}>
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center p-1 overflow-hidden transition-all duration-500 hover:scale-110">
                        <img src="/zs-logo.svg" alt="ZS" className="h-full w-full object-contain" />
                    </div>
                    {!effectivelyCollapsed && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex flex-col"
                        >
                            <span className="font-heading font-black tracking-tighter text-xl leading-none text-foreground uppercase">Helix OS</span>
                            <span className="text-[9px] font-black uppercase tracking-[0.15em] text-muted-foreground mt-1.5 whitespace-nowrap">Agentic Dataverse</span>
                        </motion.div>
                    )}
                </div>
            </div>

            {/* 2. Scrollable Navigation */}
            <nav className="flex-1 overflow-y-auto no-scrollbar py-8 px-4 space-y-8">
                {Object.entries(sections).map(([sectionName, items]) => {
                    if (items.length === 0) return null
                    
                    return (
                        <div key={sectionName} className="space-y-2">
                            {!effectivelyCollapsed && (
                                <div className="flex items-center justify-between px-3 mb-2">
                                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                        {sectionName}
                                    </h3>
                                </div>
                            )}

                            <div className="space-y-1">
                                {items.map((item) => {
                                    const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                                    const hasSubItems = item.items && item.items.length > 0
                                    const isExpanded = expandedGroups[item.name]
                                    const Icon = item.icon

                                    if (item.isRestricted && !isAdmin) {
                                        return (
                                            <div 
                                                key={item.name}
                                                className="group relative flex items-center gap-3 px-4 py-3 rounded-2xl opacity-40 cursor-not-allowed"
                                            >
                                                <Icon className="w-5 h-5 shrink-0" />
                                                {!effectivelyCollapsed && <span className="text-sm font-bold tracking-tight">{item.name}</span>}
                                                {!effectivelyCollapsed && <Lock className="ml-auto w-3 h-3" />}
                                            </div>
                                        )
                                    }

                                    return (
                                        <div key={item.name} className="space-y-1">
                                            {hasSubItems ? (
                                                <button
                                                    onClick={() => {
                                                        if (!effectivelyCollapsed) {
                                                            toggleGroup(item.name)
                                                        }
                                                        if (item.href) router.push(item.href)
                                                    }}
                                                    className={cn(
                                                        "w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 outline-none group",
                                                        isActive ? "bg-primary/5 text-primary" : "text-muted-foreground hover:bg-primary/5 hover:text-primary",
                                                        effectivelyCollapsed && "flex-col justify-center gap-1 px-1 py-3 h-auto"
                                                    )}
                                                >
                                                    <Icon className={cn("w-5 h-5 shrink-0 transition-all duration-300", isActive ? "text-primary" : "opacity-70 group-hover:opacity-100", !isActive && "group-hover:scale-110")} />
                                                    {!effectivelyCollapsed ? (
                                                        <>
                                                            <span className="text-sm font-bold tracking-tight flex-1 text-left">{item.name}</span>
                                                            <ChevronDown className={cn("w-4 h-4 transition-transform duration-300", isExpanded && "rotate-180")} />
                                                        </>
                                                    ) : (
                                                        <span className="text-[10px] font-medium opacity-70 group-hover:opacity-100 transition-opacity text-center leading-tight">
                                                            {item.name}
                                                        </span>
                                                    )}
                                                </button>
                                            ) : (
                                                <Link
                                                    href={item.href}
                                                    className={cn(
                                                        "group relative flex items-center gap-3 rounded-lg px-3 py-2 transition-all duration-200 outline-none",
                                                        isActive
                                                            ? "bg-blue-600/10 text-blue-700 dark:text-blue-400"
                                                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50",
                                                        effectivelyCollapsed && "flex-col justify-center gap-1 px-1 py-3 h-auto"
                                                    )}
                                                >
                                                    {/* Active Indicator Bar */}
                                                    {isActive && (
                                                        <motion.div
                                                            layoutId="active-nav-bar"
                                                            className="absolute left-0 w-1 h-6 bg-blue-600 rounded-r-full"
                                                        />
                                                    )}
                                                    
                                                    <Icon aria-hidden="true" className={cn("h-5 w-5 shrink-0 transition-all duration-300", isActive ? "text-blue-600" : "opacity-70 group-hover:opacity-100")} />
                                                    {!effectivelyCollapsed ? (
                                                        <span className="text-sm font-medium tracking-tight">{item.name}</span>
                                                    ) : (
                                                        <span className="text-[10px] font-medium opacity-70 group-hover:opacity-100 transition-opacity text-center leading-tight">
                                                            {item.name}
                                                        </span>
                                                    )}
                                                </Link>
                                            )}

                                            {/* Sub-items logic */}
                                            <AnimatePresence>
                                                {hasSubItems && isExpanded && !effectivelyCollapsed && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: "auto", opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        className="overflow-hidden pl-11 pr-2 space-y-1"
                                                    >
                                                        {item.items?.map((sub: NavigationItem) => {
                                                            const isSubActive = pathname === sub.href || pathname.startsWith(sub.href + "/")
                                                            const hasDeepItems = sub.items && sub.items.length > 0
                                                            const isSubExpanded = expandedGroups[sub.name]
                                                            const SubIcon = sub.icon

                                                            return (
                                                                <div key={sub.name} className="space-y-1">
                                                                    {hasDeepItems ? (
                                                                        <>
                                                                            <button
                                                                                onClick={() => toggleGroup(sub.name)}
                                                                                className={cn(
                                                                                    "w-full flex items-center justify-between py-2 text-xs font-bold transition-all group/sub",
                                                                                    isSubActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                                                                                )}
                                                                            >
                                                                                <div className="flex items-center gap-2">
                                                                                    {SubIcon && <SubIcon className="w-3.5 h-3.5" />}
                                                                                    <span>{sub.name}</span>
                                                                                </div>
                                                                                <ChevronDown className={cn("w-3 h-3 transition-transform duration-300", isSubExpanded && "rotate-180")} />
                                                                            </button>
                                                                            <AnimatePresence>
                                                                                {isSubExpanded && (
                                                                                    <motion.div
                                                                                        initial={{ height: 0, opacity: 0 }}
                                                                                        animate={{ height: "auto", opacity: 1 }}
                                                                                        exit={{ height: 0, opacity: 0 }}
                                                                                        className="overflow-hidden pl-4 space-y-1 border-l border-zinc-200 dark:border-zinc-800 ml-1.5"
                                                                                    >
                                                                                        {sub.items?.map((deepSub) => (
                                                                                            <Link
                                                                                                key={deepSub.name}
                                                                                                href={deepSub.href}
                                                                                                className={cn(
                                                                                                    "block py-1.5 text-[11px] font-medium transition-colors",
                                                                                                    pathname === deepSub.href 
                                                                                                        ? "text-primary font-black" 
                                                                                                        : "text-muted-foreground/70 hover:text-foreground"
                                                                                                )}
                                                                                            >
                                                                                                {deepSub.name}
                                                                                            </Link>
                                                                                        ))}
                                                                                    </motion.div>
                                                                                )}
                                                                            </AnimatePresence>
                                                                        </>
                                                                    ) : (
                                                                        <Link
                                                                            href={sub.href}
                                                                            className={cn(
                                                                                "block py-2 text-xs font-bold transition-colors",
                                                                                pathname === sub.href 
                                                                                    ? "text-primary border-l-2 border-primary pl-3 -ml-3" 
                                                                                    : "text-muted-foreground hover:text-foreground"
                                                                            )}
                                                                        >
                                                                            {sub.name}
                                                                        </Link>
                                                                    )}
                                                                </div>
                                                            )
                                                        })}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    )
                                })}
                                
                                {SectionToggle(sectionName)}
                            </div>
                        </div>
                    )
                })}
            </nav>

            {/* 3. Footer Section */}
            <div className={cn(
                "pb-10 bg-transparent border-t border-black/5 dark:border-white/5",
                effectivelyCollapsed && "flex justify-center"
            )}>
                    <div className="space-y-1">
                        <Link
                            href="/settings"
                            className={cn(
                                "flex items-center gap-3 px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 transition-all duration-200 rounded-lg mx-2",
                                effectivelyCollapsed && "justify-center px-0 mx-0 rounded-none bg-transparent"
                            )}
                        >
                            <Settings className="w-5 h-5 shrink-0 opacity-70" />
                            {!effectivelyCollapsed && <span className="font-medium text-sm">Settings</span>}
                        </Link>
                        <button 
                            onClick={logout}
                            className={cn(
                                "flex items-center gap-3 px-4 py-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all duration-200 rounded-lg mx-2 w-[calc(100%-1rem)]",
                                effectivelyCollapsed && "justify-center px-0 mx-0 rounded-none bg-transparent"
                            )}
                        >
                            <LogOut className="w-5 h-5 shrink-0 opacity-70" />
                            {!effectivelyCollapsed && <span className="font-medium text-sm">Log Out</span>}
                        </button>
                    </div>
                {!effectivelyCollapsed && (
                    <div className="px-6 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/30">
                        <span>Helix OS</span>
                        <span>v{pkg.version}</span>
                    </div>
                )}
            </div>

        </aside>
    )
}
