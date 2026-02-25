"use client"

import React, { Suspense } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
    Library,
    ShieldAlert,
    FileCheck,
    Clock,
    Code2,
    Filter,
    Search,
    Bot
} from "lucide-react"
import { PersonaGuard } from "@/components/shell/persona-guard"

import { useRouter, useSearchParams } from "next/navigation"

const navItems = [
    { name: "All Policies", href: "/policies", icon: Library },
    { name: "Lifecycle Review", href: "/policies/lifecycle", icon: Clock },
    { name: "Policy as Code", href: "/policies/codified", icon: Code2 },
    { name: "Agent Panel", href: "/policies/agents", icon: Bot },
]

const categories = [
    { name: "Privacy", count: 12 },
    { name: "Security", count: 8 },
    { name: "Quality", count: 15 },
    { name: "Retention", count: 5 },
]

// Inner component that uses useSearchParams
function PolicyLayoutContent({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const router = useRouter()
    const searchParams = useSearchParams()

    const activeCategory = searchParams.get("category")

    // Determine if we should hide the sidebar for full-workspace views
    const hidesSidebar = pathname.startsWith("/policies/codified") ||
        pathname.startsWith("/policies/lifecycle") ||
        pathname.startsWith("/policies/agents")


    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const query = formData.get("search") as string
        const params = new URLSearchParams(searchParams.toString())
        if (query) {
            params.set("q", query)
        } else {
            params.delete("q")
        }
        router.push(`${pathname}?${params.toString()}`)
    }

    const setCategory = (category: string) => {
        const params = new URLSearchParams(searchParams.toString())
        if (category === activeCategory) {
            params.delete("category")
        } else {
            params.set("category", category)
        }
        router.push(`${pathname}?${params.toString()}`)
    }

    return (
        <PersonaGuard requiredRole="admin">
            <div className="flex h-full">
                {/* Faceted Sidebar - Hidden on Codified and Lifecycle views to maximize workspace */}
                {!hidesSidebar && (
                    <aside className="w-64 border-r border-border bg-card/50 backdrop-blur-sm p-6 flex flex-col gap-8 shrink-0">
                        <div>
                            <nav className="space-y-1">
                                {navItems.map((item) => {
                                    const isActive = pathname === item.href
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            target="_self"
                                            className={cn(
                                                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all hover:bg-accent",
                                                isActive
                                                    ? "bg-primary/10 text-primary shadow-sm"
                                                    : "text-muted-foreground hover:text-foreground"
                                            )}
                                        >
                                            <item.icon className="h-4 w-4" />
                                            {item.name}
                                        </Link>
                                    )
                                })}
                            </nav>
                        </div>

                        <div>
                            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-2">
                                Categories
                            </h2>
                            <div className="space-y-1 px-2">
                                {categories.map((cat) => (
                                    <button
                                        key={cat.name}
                                        onClick={() => setCategory(cat.name)}
                                        className={cn(
                                            "flex items-center justify-between w-full group py-1.5 text-sm transition-colors",
                                            activeCategory === cat.name ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground"
                                        )}
                                    >
                                        <span className="flex items-center gap-2">
                                            <div className={cn(
                                                "h-1.5 w-1.5 rounded-full transition-colors",
                                                activeCategory === cat.name ? "bg-primary" : "bg-border group-hover:bg-primary"
                                            )} />
                                            {cat.name}
                                        </span>
                                        <span className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded border border-border">
                                            {cat.count}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mt-auto pt-6 border-t border-border">
                            <div className="bg-primary/5 rounded-lg p-4 border border-primary/10">
                                <div className="flex items-center gap-2 text-primary mb-2">
                                    <ShieldAlert className="h-4 w-4" />
                                    <span className="text-xs font-bold uppercase">Compliance Alert</span>
                                </div>
                                <p className="text-[10px] text-muted-foreground leading-relaxed">
                                    4 policies are currently pending annual review. Ensure remediation before next audit.
                                </p>
                            </div>
                        </div>
                    </aside>
                )}

                {/* Main Content Area */}
                <main className="flex-1 flex flex-col overflow-hidden min-w-0">
                    <header className="h-16 border-b border-border px-8 flex items-center justify-between bg-card/30 backdrop-blur-md shrink-0">
                        <div className="flex items-center gap-4">
                            <h1 className="text-3xl font-bold tracking-tight text-foreground">
                                Policy Center
                            </h1>
                        </div>
                        <div className="flex items-center gap-3">
                            <form onSubmit={handleSearch} className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                <input
                                    name="search"
                                    type="text"
                                    autoComplete="off"
                                    defaultValue={searchParams.get("q") || ""}
                                    placeholder="Search library…"
                                    className="h-9 w-64 pl-9 pr-4 rounded-full border border-border bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-inner"
                                />
                            </form>
                        </div>
                    </header>
                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {children}
                    </div>
                </main>
            </div>
        </PersonaGuard>
    )
}

// Default export with Suspense boundary for static generation
export default function PolicyLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <Suspense fallback={
            <div className="flex h-full items-center justify-center">
                <div className="animate-pulse text-muted-foreground">Loading…</div>
            </div>
        }>
            <PolicyLayoutContent>{children}</PolicyLayoutContent>
        </Suspense>
    )
}
