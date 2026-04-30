"use client"

import { useState, useCallback } from "react"
import { Search, Bell, Menu, X } from "lucide-react"
import { usePathname } from "next/navigation"
import { useMemo } from "react"
import { cn } from "@/lib/utils"
import { useSidebar } from "./sidebar-context"
import { ThemeToggle } from "./theme-toggle"
import { PersonaSwitcher } from "./persona-switcher"
import { RadiantPromptInput } from "@/components/atomic/radiant-prompt-input"
import { NAVIGATION_ITEMS } from "./sidebar-config"

export function Header() {
    const pathname = usePathname()
    const { isCollapsed, toggleSidebar, isMobile } = useSidebar()
    const [searchQuery, setSearchQuery] = useState("")

    const currentSection = useMemo(() => {
        // Explicit mapping for Discovery section
        const discoverPaths = [
            "/marketplace",
            "/agentic-marketplace",
            "/research-notebook",
            "/notebook",
            "/ai-model-registry",
            "/ai/registry",
            "/home",
            "/command-center",
            "/landing"
        ]

        const isDiscover = discoverPaths.some(path => 
            pathname === path || pathname.startsWith(path + "/")
        )

        return isDiscover ? "Discover" : "Workspace"
    }, [pathname])

    const handleSearch = (value: string) => {
        setSearchQuery(value)
        // Trigger Cmd+K event to open ResearchCommandPalette
        const event = new KeyboardEvent('keydown', {
            key: 'k',
            metaKey: true,
            bubbles: true
        });
        document.dispatchEvent(event);
    }

    return (
        <header className={cn(
            "fixed top-0 right-0 z-[80] flex h-16 items-center transition-all duration-700 ease-in-out px-6 gap-6",
            "bg-white dark:bg-[#0B0E14]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800",
            isMobile ? "left-0" : (isCollapsed ? "left-20" : "left-64")
        )}>
            {/* Left Section - Context/Breadcrumbs */}
            <div className="flex items-center gap-4 flex-1">
                {isMobile && (
                    <button
                        onClick={toggleSidebar}
                        className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                    >
                        {isCollapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
                    </button>
                )}
                <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-slate-500">
                    <span className="hover:text-slate-900 cursor-pointer">Helix</span>
                    <span className="opacity-40">/</span>
                    <span className="text-slate-900 dark:text-slate-200">{currentSection}</span>
                </div>
            </div>

            {/* Middle Section - Unified Search (Cmd+K) */}
            <div className="flex-1 max-w-xl hidden md:block">
                <div 
                    onClick={() => handleSearch("")}
                    className="group flex items-center gap-3 px-4 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer hover:border-blue-500/50 transition-all"
                >
                    <Search className="w-4 h-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
                    <span className="text-sm text-slate-400 flex-1">Search or ask anything...</span>
                    <kbd className="hidden lg:flex h-5 items-center gap-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-1.5 font-mono text-[10px] font-medium text-slate-500 opacity-100">
                        <span className="text-xs">⌘</span>K
                    </kbd>
                </div>
            </div>

            {/* Right Section - Account/System */}
            <div className="flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-2 px-2 py-1 rounded-lg border bg-slate-50/50 dark:bg-slate-800/30">
                    <ThemeToggle />
                    <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700 mx-1" />
                    <button className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-all relative">
                        <Bell className="h-4.5 w-4.5" />
                        <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-blue-600" />
                    </button>
                </div>

                <PersonaSwitcher />
            </div>
        </header>
    )
}
