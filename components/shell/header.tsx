"use client"

import { useState, useCallback } from "react"
import { Search, Bell, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useSidebar } from "./sidebar-context"
import { ThemeToggle } from "./theme-toggle"
import { PersonaSwitcher } from "./persona-switcher"

export function Header() {
    const { isCollapsed, toggleSidebar, isMobile } = useSidebar()
    const [searchQuery, setSearchQuery] = useState("")

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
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
            "fixed top-0 right-0 z-[9000] isolate flex h-16 items-center border-b border-border bg-background/80 backdrop-blur-xl transition-all duration-300 ease-in-out px-12 gap-4",
            isMobile ? "left-0" : (isCollapsed ? "left-16" : "left-64")
        )}>
            {/* Mobile Menu Toggle */}
            {isMobile && (
                <button
                    onClick={toggleSidebar}
                    aria-label={isCollapsed ? "Open navigation menu" : "Close navigation menu"}
                    className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-accent transition-colors"
                >
                    {isCollapsed ? <Menu className="h-5 w-5" aria-hidden="true" /> : <X className="h-5 w-5" aria-hidden="true" />}
                </button>
            )}

            {/* Global Search Bar */}
            <form onSubmit={handleSearch} className="relative group flex-1 md:flex-none">
                <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                    type="text"
                    name="global-search"
                    aria-label="Global Search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search…"
                    className="h-10 w-full md:w-72 pl-9 pr-4 rounded-xl border border-border bg-muted/40 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary focus:bg-background transition-all"
                />
            </form>

            {/* Spacer */}
            <div className="flex-1 hidden md:block" />

            <div className="flex items-center gap-2 md:gap-4">
                <ThemeToggle />

                <button
                    aria-label="View notifications"
                    className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl hover:bg-accent text-muted-foreground transition-colors relative"
                >
                    <Bell className="h-5 w-5" aria-hidden="true" />
                    <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-primary border-2 border-background" />
                </button>

                <PersonaSwitcher />
            </div>
        </header>
    )
}
