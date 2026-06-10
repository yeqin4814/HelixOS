"use client"

import { usePathname, useSearchParams } from "next/navigation"
import Link from "next/link"
import { useState } from "react"
import { FlaskConical, Library, Sparkles, ChevronDown, Binary, LayoutDashboard } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { EvidenceToolkit } from "@/components/features/evidence-center/evidence-toolkit"
import { cn } from "@/lib/utils"
import { PersonaGuard } from "@/components/layout/persona-guard"
import { useActivityStore } from "@/lib/stores/activity-store"
import { EvidenceAgentModal } from "@/components/features/evidence-center/EvidenceAgentModal"
import { useEvidencePortfolio } from "@/components/features/evidence-center/hooks/use-evidence-portfolio"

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
    const isMedTech = pathname.includes("/medtech")
    const showRouteChrome = !isMedTech
    
    const [isToolkitOpen, setIsToolkitOpen] = useState(false)
    const [isAgentModalOpen, setIsAgentModalOpen] = useState(false)
    const [toolkitDefaultTab, setToolkitDefaultTab] = useState<"templates" | "cohorts" | "variables" | "activity">("templates")
    const { activities } = useActivityStore()
    const {
        selectedTA,
        setSelectedTA,
        therapeuticAreaOptions,
        selectedProduct,
        setSelectedProduct,
        availableProducts,
    } = useEvidencePortfolio()

    const navItems: NavItem[] = [
        { label: "Portfolio", href: "/evidence-center", icon: LayoutDashboard },
        { label: "Foresight", href: "/evidence-center/foresight", icon: Sparkles },
        { label: "Cohort Library", href: "/evidence-center/cohorts", icon: Library },
        { label: "Variable Library", href: "/evidence-center/variables", icon: Binary },
    ]

    const handleToolkitOpen = (tab: "templates" | "cohorts" | "variables" | "activity" = "templates") => {
        setToolkitDefaultTab(tab)
        setIsToolkitOpen(true)
    }

    return (
        <PersonaGuard requiredRole="any" blockOperationsLead={true}>
            <div className="flex h-full flex-col">
                {showRouteChrome && (
                    <div className="relative z-20 px-4 pb-3 pt-3 md:px-5">
                        <section className="rounded-[24px] border border-white/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.88),rgba(255,255,255,0.72))] px-4 py-3 shadow-[0_24px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl">
                            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:gap-4">
                                <nav className="flex min-w-0 flex-wrap items-center gap-2 xl:flex-1" aria-label="Evidence Center module navigation">
                                    {navItems.map((item) => {
                                        const isPortfolio = item.href === "/evidence-center"
                                        const isActive = isPortfolio
                                            ? isLanding
                                            : (pathname === item.href || pathname.startsWith(item.href + "/"))

                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                className={cn(
                                                    "inline-flex items-center rounded-full px-3 py-1.5 font-sans text-[10px] font-black uppercase tracking-[0.12em] transition-all",
                                                    isActive
                                                        ? "border border-slate-200 bg-white text-slate-900"
                                                        : "border border-transparent text-slate-400 hover:bg-white/70 hover:text-slate-700"
                                                )}
                                            >
                                                {item.label}
                                            </Link>
                                        )
                                    })}
                                </nav>

                                <div className="flex min-w-0 flex-wrap items-center justify-end gap-x-2 gap-y-2 xl:ml-auto xl:flex-nowrap xl:justify-end">
                                    <div
                                        className="flex min-w-0 flex-wrap items-center justify-end gap-x-2 gap-y-1.5 rounded-full border border-slate-200/80 bg-white/70 px-2.5 py-1.5 xl:flex-nowrap"
                                        aria-label="Evidence Center focus context"
                                    >
                                        <span className="shrink-0 font-sans text-[9px] font-black uppercase tracking-[0.14em] text-slate-400">
                                            Focus
                                        </span>

                                        <label className="flex min-w-[132px] items-center gap-1.5 xl:min-w-[118px]">
                                            <span className="shrink-0 font-sans text-[9px] font-black uppercase tracking-[0.12em] text-slate-300">TA</span>
                                            <select
                                                value={selectedTA}
                                                onChange={(event) => setSelectedTA(event.target.value as typeof selectedTA)}
                                                className="w-full min-w-0 appearance-none border-0 border-b border-slate-200 bg-transparent px-0 py-0.5 font-sans text-[11px] font-semibold text-slate-600 outline-none transition focus:border-slate-400"
                                            >
                                                {therapeuticAreaOptions.map((option) => (
                                                    <option key={option} value={option}>{option}</option>
                                                ))}
                                            </select>
                                        </label>

                                        <label className="flex min-w-[144px] items-center gap-1.5 xl:min-w-[132px]">
                                            <span className="shrink-0 font-sans text-[9px] font-black uppercase tracking-[0.12em] text-slate-300">Product</span>
                                            <select
                                                value={selectedProduct}
                                                onChange={(event) => setSelectedProduct(event.target.value as typeof selectedProduct)}
                                                className="w-full min-w-0 appearance-none border-0 border-b border-slate-200 bg-transparent px-0 py-0.5 font-sans text-[11px] font-semibold text-slate-600 outline-none transition focus:border-slate-400"
                                            >
                                                {availableProducts.map((option) => (
                                                    <option key={option} value={option}>{option}</option>
                                                ))}
                                            </select>
                                        </label>
                                    </div>

                                        {!isLanding && (
                                            <Button
                                                data-agent-trigger="true"
                                                onClick={() => setIsAgentModalOpen(true)}
                                                aria-label="Launch Evidence Agent"
                                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-4 font-sans text-[10px] font-black uppercase tracking-[0.16em] text-blue-700 hover:bg-blue-100"
                                            >
                                                <Sparkles className="h-3 w-3" aria-hidden="true" />
                                                Evidence Agent
                                            </Button>
                                        )}

                                        <Button
                                            onClick={() => handleToolkitOpen("templates")}
                                            variant="ghost"
                                            className={cn(
                                                "relative inline-flex h-9 items-center gap-2 rounded-full border px-4 font-sans text-[10px] font-black uppercase tracking-[0.16em]",
                                                isToolkitOpen
                                                    ? "border-blue-200 bg-blue-50 text-blue-700"
                                                    : "border-slate-200 bg-white/80 text-slate-600 hover:bg-slate-50"
                                            )}
                                        >
                                            Toolkit
                                            {activities.length > 0 && (
                                                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[8px] text-white">
                                                    {activities.length}
                                                </span>
                                            )}
                                            <ChevronDown className={cn("h-3 w-3 transition-transform", isToolkitOpen && "rotate-180")} />
                                        </Button>
                                </div>
                            </div>
                        </section>
                    </div>
                )}

                {showRouteChrome && (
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
                    therapeuticArea={selectedTA}
                    product={selectedProduct}
                />

                <div className="flex-1 overflow-auto">
                    {children}
                </div>
            </div>
        </PersonaGuard>
    )
}
