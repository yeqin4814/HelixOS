"use client"

import { useState, useCallback } from "react"
import { Search, Bell, PanelRightClose, User, Check, Shield, Briefcase, LogOut, ChevronDown, Loader2, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/auth-context"
import { useSidebar } from "./sidebar-context"
import { useRouter } from "next/navigation"
import { ThemeToggle } from "./theme-toggle"

export function Header() {
    const { isAdmin, isOperationsLead, setRole, user, logout, isLoading } = useAuth()
    const { isCollapsed, toggleSidebar, isMobile } = useSidebar()
    const router = useRouter()
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")

    const toggleRole = useCallback((role: "admin" | "business_user" | "operations_lead") => {
        setIsMenuOpen(false)
        const currentRole = isAdmin ? "admin" : isOperationsLead ? "operations_lead" : "business_user"
        if (currentRole === role) return
        setRole(role)

        // Navigate to default page for the selected persona
        if (role === "admin") {
            router.push("/command-center")
        } else if (role === "operations_lead") {
            router.push("/quality")
        } else {
            router.push("/home")
        }
    }, [isAdmin, isOperationsLead, setRole, router])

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

                {/* User Profile & Role Switcher */}
                <div className="relative">
                    <button
                        data-testid="role-switcher-trigger"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        disabled={isLoading}
                        className="flex items-center gap-2 md:gap-3 pl-3 pr-2 py-1.5 rounded-xl border border-border bg-muted/30 hover:bg-accent transition-all focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary outline-none animate-in fade-in duration-500 shadow-sm disabled:opacity-50"
                        aria-expanded={isMenuOpen}
                        aria-haspopup="true"
                    >
                        <div className="hidden sm:flex flex-col items-end leading-none">
                            <span className="text-xs font-bold text-foreground">
                                {isLoading ? "…" : (isAdmin ? "Management" : isOperationsLead ? "Operations" : "Business")}
                            </span>
                            <span className="text-[10px] text-muted-foreground opacity-70">
                                {user?.email?.split('@')[0] || "Guest"}
                            </span>
                        </div>
                        <div className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-lg ring-2 ring-background transition-all shadow-sm",
                            isAdmin ? "bg-primary text-primary-foreground" : isOperationsLead ? "bg-amber-500 text-white" : "bg-emerald-500 text-white"
                        )}>
                            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <User className="h-4 w-4" />}
                        </div>
                        <ChevronDown className="h-3 w-3 text-muted-foreground transition-transform group-aria-expanded:rotate-180" />
                    </button>

                    {/* Custom Dropdown */}
                    {isMenuOpen && (
                        <>
                            <div className="fixed inset-0 z-40 bg-black/5 overscroll-behavior-contain" onClick={() => setIsMenuOpen(false)} />
                            <div role="menu" aria-label="Switch persona" className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-popover/90 backdrop-blur-xl p-1.5 shadow-2xl z-[9999] animate-in fade-in zoom-in-95 duration-200 overscroll-behavior-contain">
                                <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                                    Switch Persona
                                </div>

                                <button
                                    role="menuitem"
                                    data-testid="role-option-admin"
                                    onClick={() => toggleRole("admin")}
                                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent"
                                >
                                    <Shield className="h-4 w-4 text-primary" />
                                    <span className="flex-1 text-left font-medium">Management Team</span>
                                    {isAdmin && <Check className="h-4 w-4 text-primary" />}
                                </button>

                                <button
                                    role="menuitem"
                                    data-testid="role-option-operations"
                                    onClick={() => toggleRole("operations_lead")}
                                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent"
                                >
                                    <Briefcase className="h-4 w-4 text-amber-500" />
                                    <span className="flex-1 text-left font-medium">Operations Lead</span>
                                    {isOperationsLead && <Check className="h-4 w-4 text-amber-500" />}
                                </button>

                                <button
                                    role="menuitem"
                                    data-testid="role-option-business"
                                    onClick={() => toggleRole("business_user")}
                                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent"
                                >
                                    <Briefcase className="h-4 w-4 text-emerald-500" />
                                    <span className="flex-1 text-left font-medium">Business User</span>
                                    {!isAdmin && !isOperationsLead && <Check className="h-4 w-4 text-emerald-500" />}
                                </button>

                                <div className="h-px bg-border my-1.5 mx-1" />
                                <button
                                    onClick={() => {
                                        logout()
                                        setIsMenuOpen(false)
                                    }}
                                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10 outline-none focus-visible:bg-destructive/10"
                                >
                                    <LogOut className="h-4 w-4" />
                                    <span className="font-medium">Sign Out</span>
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </header>
    )
}
