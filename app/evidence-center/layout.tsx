"use client"

import { usePathname, useSearchParams } from "next/navigation"
import Link from "next/link"
import { useState } from "react"
import { FlaskConical, BookOpen, Library, FolderKanban, Sparkles, ChevronDown, Clock, Binary, LayoutDashboard, Layers } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { EvidenceToolkit } from "@/components/features/evidence-center/evidence-toolkit"
import { cn } from "@/lib/utils"
import { PersonaGuard } from "@/components/layout/persona-guard"
import { useActivityStore } from "@/lib/stores/activity-store"
import { PageHeader } from "@/components/atomic/page-header"
import { EvidenceAgentModal } from "@/components/features/evidence-center/EvidenceAgentModal"
import { useAuth } from "@/components/auth-context"

interface NavItem {
    label: string
    href: string
    icon: typeof FlaskConical
    badge?: number
}

export default function EvidenceCenterLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const isRoot = pathname === "/evidence-center"
    const isLanding = isRoot && searchParams.get('launch') !== 'true'
    
    const [isToolkitOpen, setIsToolkitOpen] = useState(false)
    const [isAgentModalOpen, setIsAgentModalOpen] = useState(false)
    const [toolkitDefaultTab, setToolkitDefaultTab] = useState<"templates" | "cohorts" | "variables" | "activity">("templates")
    const { activities } = useActivityStore()
    const isMedTech = pathname.includes("/medtech")

    const navItems: NavItem[] = [
        { label: "Portfolio", href: "/evidence-center", icon: LayoutDashboard },
        { label: "Cohort Library", href: "/evidence-center/cohorts", icon: Library },
        { label: "Variable Library", href: "/evidence-center/variables", icon: Binary },
    ]

    const handleToolkitOpen = (tab: "templates" | "cohorts" | "variables" | "activity" = "templates") => {
        setToolkitDefaultTab(tab)
        setIsToolkitOpen(true)
    }

    return (
        <PersonaGuard requiredRole="any" blockOperationsLead={true}>
            <div className="flex flex-col h-full">
                {/* Module PageHeader — always visible */}
                {!isMedTech && (
                    <div className="px-6 pt-4 w-full relative z-20">
                        <PageHeader
                            title="Evidence Center"
                            description="Strategic evidence generation, real-world data analysis, and scientific research workflows."
                            badge="Research Intelligence"
                            badgeVariant="indigo"
                            icon={FlaskConical}
                            className="mb-1"
                        />
                    </div>
                )}

                {/* Sub-header with horizontal navigation — always visible */}
                {!isMedTech && (
                    <div className="px-6 w-full relative z-20">
                        <div className="flex items-center justify-between py-3">
                            <div className="flex items-center gap-6">
                                <nav className="flex items-center gap-1 bg-muted/30 p-1 rounded-2xl border border-border/40 backdrop-blur-sm">
                                    {navItems.map((item) => {
                                        // "Portfolio" is active when on the landing page (no ?launch)
                                        const isPortfolio = item.href === "/evidence-center"
                                        const isActive = isPortfolio
                                            ? isLanding
                                            : (pathname === item.href || pathname.startsWith(item.href + "/"))

                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                className={cn(
                                                    "flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm transition-all text-[10px] uppercase tracking-[0.15em]",
                                                    isActive
                                                        ? "bg-white dark:bg-slate-900 text-foreground shadow-sm font-black border border-border/50"
                                                        : "text-muted-foreground hover:text-foreground hover:bg-white/50 font-bold"
                                                )}
                                            >
                                                <item.icon className={cn("h-3.5 w-3.5", isActive ? "text-primary" : "text-muted-foreground/40")} />
                                                {item.label}
                                                {item.badge && (
                                                    <span className={cn(
                                                        "ml-1.5 px-2 py-0.5 rounded-full text-[9px] font-black",
                                                        isActive
                                                            ? "bg-primary/10 text-primary border border-primary/20"
                                                            : "bg-muted text-muted-foreground/60"
                                                    )}>
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </Link>
                                        )
                                    })}
                                </nav>
                            </div>

                            <div className="flex items-center gap-4">
                                <Button
                                    data-agent-trigger="true"
                                    onClick={() => setIsAgentModalOpen(true)}
                                    aria-label="Launch Evidence Agent"
                                    className="inline-flex items-center gap-1.5 px-4 h-8 rounded-full bg-amber-500/10 text-amber-600 text-[10px] font-black uppercase tracking-[0.2em] border border-amber-500/20 hover:bg-amber-500/20 transition-[background-color,transform,shadow] shadow-[0_0_15px_rgba(245,158,11,0.1)] active:scale-95 group"
                                >
                                    <Sparkles className="w-3 h-3 group-hover:animate-spin-slow transition-transform" aria-hidden="true" />
                                    Evidence Agent
                                </Button>
                                
                                <div className="flex items-center gap-2">
                                    <Button
                                        onClick={() => handleToolkitOpen("activity")}
                                        variant="ghost"
                                        className={cn(
                                            "h-10 w-10 rounded-2xl border border-border p-0 transition-all flex items-center justify-center group relative",
                                            activities.length > 0 ? "bg-indigo-500/10 text-indigo-600 border-indigo-200" : "bg-muted/50 text-muted-foreground"
                                        )}
                                    >
                                        <Clock className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
                                        {activities.length > 0 && (
                                            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[8px] font-black text-white border-2 border-background ring-2 ring-indigo-500/10">
                                                {activities.length}
                                            </span>
                                        )}
                                    </Button>

                                    <Button
                                        onClick={() => handleToolkitOpen("templates")}
                                        variant="ghost"
                                        className={cn(
                                            "h-10 rounded-2xl border border-border px-6 transition-all flex items-center gap-2 group",
                                            isToolkitOpen && toolkitDefaultTab !== "activity"
                                                ? "bg-primary text-primary-foreground shadow-premium border-primary" 
                                                : "bg-muted/50 hover:bg-white text-muted-foreground hover:text-foreground hover:shadow-premium"
                                        )}
                                    >
                                        <BookOpen className={cn("h-4 w-4 shrink-0 transition-transform group-hover:scale-110", isToolkitOpen && "text-white")} />
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Toolkit</span>
                                        <ChevronDown className={cn("h-3 w-3 transition-transform opacity-40", isToolkitOpen && "rotate-180 opacity-100")} />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {!isMedTech && (
                    <EvidenceToolkit 
                        isOpen={isToolkitOpen} 
                        onClose={() => setIsToolkitOpen(false)} 
                        defaultTab={toolkitDefaultTab}
                        onSelect={(id) => console.log("Selected Toolkit Item:", id)} 
                    />
                )}

                <EvidenceAgentModal 
                    isOpen={isAgentModalOpen} 
                    onClose={() => setIsAgentModalOpen(false)} 
                />

                {/* Main Content */}
                <div className="flex-1 overflow-auto">
                    {children}
                </div>
            </div>
        </PersonaGuard>
    )
}
