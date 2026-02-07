"use client"

import { useState, useCallback } from "react"
import { Search, Bell, PanelRightClose, User, Check, Shield, Briefcase, LogOut, ChevronDown, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/auth-context"

export function Header() {
    const { isAdmin, setRole, user, logout, isLoading } = useAuth()
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    const toggleRole = useCallback(async (role: "admin" | "business_user") => {
        setIsMenuOpen(false)
        await setRole(role)
    }, [setRole])

    return (
        <header className="fixed top-0 right-0 left-64 z-40 flex h-16 items-center border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 gap-4">
            {/* ... (Search code unchanged) ... */}
            <div className="flex flex-1 items-center gap-4">
                {/* Search block skipped in replacement context if strict matching, but let's be safe and target the top of component */}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4">
                {/* ... (Overlay/Bell skipped) ... */}

                {/* User Profile & Role Switcher */}
                <div className="relative">
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        disabled={isLoading}
                        className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-full border border-border hover:bg-accent transition-colors outline-none group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <div className="flex flex-col items-end leading-none">
                            <span className="text-xs font-semibold text-foreground">
                                {isLoading ? "Switching..." : (isAdmin ? "Management Team" : "Business User")}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                                {user?.email || "Guest"}
                            </span>
                        </div>
                        <div className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-full ring-2 ring-background transition-colors",
                            isAdmin ? "bg-primary/10 text-primary" : "bg-emerald-500/10 text-emerald-600"
                        )}>
                            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <User className="h-4 w-4" />}
                        </div>
                        <ChevronDown className="h-3 w-3 text-muted-foreground" />
                    </button>

                    {/* Custom Dropdown */}
                    {isMenuOpen && (
                        <>
                            <div
                                className="fixed inset-0 z-40"
                                onClick={() => setIsMenuOpen(false)}
                            />
                            <div className="absolute right-0 top-full mt-2 w-56 rounded-md border border-border bg-popover p-1 shadow-md z-50 animate-in fade-in zoom-in-95 duration-200">
                                <div className="px-2 py-1.5 text-sm font-semibold text-foreground">
                                    Switch Persona
                                </div>
                                <div className="h-px bg-border my-1" />

                                <button
                                    onClick={() => toggleRole("admin")}
                                    className="relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground justify-between"
                                >
                                    <div className="flex items-center gap-2">
                                        <Shield className="h-4 w-4 text-muted-foreground" />
                                        <span>Management Team</span>
                                    </div>
                                    {isAdmin && <Check className="h-4 w-4 text-primary" />}
                                </button>

                                <button
                                    onClick={() => toggleRole("business_user")}
                                    className="relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground justify-between"
                                >
                                    <div className="flex items-center gap-2">
                                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                                        <span>Business User</span>
                                    </div>
                                    {!isAdmin && <Check className="h-4 w-4 text-emerald-600" />}
                                </button>

                                <div className="h-px bg-border my-1" />
                                <button
                                    onClick={() => {
                                        logout()
                                        setIsMenuOpen(false)
                                    }}
                                    className="relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-destructive/10 hover:text-destructive text-muted-foreground gap-2"
                                >
                                    <LogOut className="h-4 w-4" />
                                    <span>Sign Out</span>
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </header>
    )
}
