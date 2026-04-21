"use client"

import { useState, useCallback } from "react"
import { Search, Bell, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useSidebar } from "./sidebar-context"
import { ThemeToggle } from "./theme-toggle"
import { PersonaSwitcher } from "./persona-switcher"
import { RadiantPromptInput } from "@/components/atomic/radiant-prompt-input"

export function Header() {
    const { isCollapsed, toggleSidebar, isMobile } = useSidebar()
    const [searchQuery, setSearchQuery] = useState("")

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
            "fixed top-0 right-0 z-[9000] flex h-20 items-center transition-all duration-500 ease-in-out px-8 gap-8",
            "bg-background/40 backdrop-blur-3xl border-b border-black/5 dark:border-white/5",
            isMobile ? "left-0" : (isCollapsed ? "left-20" : "left-64")
        )}>
            {/* Left Section - Quick Spacing or Logo Area */}
            <div className="flex items-center gap-8 flex-1">
                {isMobile && (
                    <button
                        onClick={toggleSidebar}
                        className="flex h-10 w-10 items-center justify-center rounded-2xl hover:bg-accent transition-all"
                    >
                        {isCollapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
                    </button>
                )}
            </div>

            {/* Right Section - Account/System */}
            <div className="flex items-center gap-3 shrink-0">
                {/* Premium Radiant Search relocated to right */}
                <div className="hidden md:block w-64 lg:w-80 translate-y-0.5">
                    <RadiantPromptInput 
                        value={searchQuery}
                        onChange={setSearchQuery}
                        onSubmit={handleSearch}
                        placeholder="Ask Helix Anything..."
                    />
                </div>

                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                    <ThemeToggle />
                    <div className="w-[1px] h-4 bg-muted-foreground/20" />
                    <button className="p-1.5 text-muted-foreground hover:text-foreground hover:scale-110 transition-all relative">
                        <Bell className="h-4.5 w-4.5" />
                        <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 border-2 border-background" />
                    </button>
                </div>

                <PersonaSwitcher />
            </div>
        </header>
    )
}
