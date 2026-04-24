"use client"

import React from "react"
import {
    Target,
    Database,
    FileText as FileTextIcon,
    Layers,
    Binary,
    Terminal,
    ShieldCheck,
    Repeat,
    BookOpen,
    ChevronDown,
    ArrowLeft
} from "lucide-react"
import { Button } from "@/components/atomic/button"
import { cn } from "@/lib/utils"
export type TabId = "canvas" | "sandbox" | "causal" | "gaps" | "governance" | "reporting" | "templates"

interface EvidenceSidebarProps {
    activeTab: TabId
    setActiveTab: (tab: TabId) => void
    stakeholderConfig: any
    onSwitchFocus: () => void
    onBackToPortfolio: () => void
}

export function EvidenceSidebar({
    activeTab,
    setActiveTab,
    stakeholderConfig,
    onSwitchFocus,
    onBackToPortfolio
}: EvidenceSidebarProps) {
    return (
        <aside data-testid="evidence-sidebar" className="w-72 border-r border-border bg-card flex flex-col h-full shadow-premium backdrop-blur-3xl">
            {/* Domain Focus Header */}
            <div className="p-4 border-b border-border">
                <div className="flex items-center justify-between mb-3">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onBackToPortfolio}
                        className="h-8 flex items-center gap-2 px-2 -ml-2 text-primary hover:text-primary/80 font-black uppercase tracking-tighter text-[10px]"
                    >
                        <ArrowLeft className="h-3 w-3" />
                        Portfolio
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onSwitchFocus}
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    >
                        <Repeat className="h-4 w-4" />
                    </Button>
                </div>
                <h2 className="text-xl font-black text-foreground uppercase tracking-tight leading-none italic">
                    Workbench
                </h2>
                <div className="flex items-center gap-1.5 mt-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">{stakeholderConfig?.label || "Active Study"}</span>
                </div>
            </div>

            {/* Lifecycle Navigation */}
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
                
                {/* 1. PLAN PHASE */}
                <div className="space-y-1.5">
                    <h3 className="px-3 text-[9px] font-black text-muted-foreground/80 uppercase tracking-[0.2em] mb-2">I. Plan & Design</h3>
                    <TabLink
                        id="canvas"
                        activeId={activeTab}
                        onClick={() => setActiveTab("canvas")}
                        icon={Target}
                        label="Study Canvas"
                        color="amber"
                        testId="tab-canvas"
                    />
                </div>

                {/* 2. TEST PHASE */}
                <div className="space-y-1.5">
                    <h3 className="px-3 text-[9px] font-black text-muted-foreground/80 uppercase tracking-[0.2em] mb-2">II. Test & Verify</h3>
                    <TabLink
                        id="sandbox"
                        activeId={activeTab}
                        onClick={() => setActiveTab("sandbox")}
                        icon={Database}
                        label="Data Sandbox"
                        color="emerald"
                        testId="tab-sandbox"
                    />
                </div>

                {/* 3. EXECUTE PHASE */}
                <div className="space-y-1.5">
                    <h3 className="px-3 text-[9px] font-black text-muted-foreground/80 uppercase tracking-[0.2em] mb-2">III. Execute & Valid.</h3>
                    <TabLink
                        id="causal"
                        activeId={activeTab}
                        onClick={() => setActiveTab("causal")}
                        icon={Binary}
                        label="Inference Engine"
                        color="emerald"
                        testId="tab-causal"
                    />
                    <TabLink
                        id="gaps"
                        activeId={activeTab}
                        onClick={() => setActiveTab("gaps")}
                        icon={Layers}
                        label="Gap Hub"
                        color="amber"
                        testId="tab-gaps"
                    />
                </div>

                {/* 4. PACKAGE PHASE */}
                <div className="space-y-1.5">
                    <h3 className="px-3 text-[9px] font-black text-muted-foreground/80 uppercase tracking-[0.2em] mb-2">IV. Package & Trust</h3>
                    <TabLink
                        id="governance"
                        activeId={activeTab}
                        onClick={() => setActiveTab("governance")}
                        icon={ShieldCheck}
                        label="Study Governance"
                        color="indigo"
                        testId="tab-governance"
                    />
                    <TabLink
                        id="reporting"
                        activeId={activeTab}
                        onClick={() => setActiveTab("reporting")}
                        icon={Terminal}
                        label="Reporting Hub"
                        color="violet"
                        testId="tab-reporting"
                    />
                </div>
            </div>


            {/* Agent Orchestration */}
            <div className="p-4 border-t border-border">
                <p className="text-[10px] font-semibold text-muted-foreground mb-3">Agent Orchestration</p>
                <div className="space-y-2">
                    {[
                        { name: "Librarian", role: "Evidence Discovery" },
                        { name: "Scribe", role: "Documentation" }, 
                        { name: "Analyst", role: stakeholderConfig?.type === 'regulator' ? "Biostatistics" : "Research" }
                    ].map((agent) => (
                        <div key={agent.name} data-testid={`agent-${agent.name.toLowerCase()}`} className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted/50 group transition-all">
                            <div className="h-10 w-10 rounded-[1.2rem] bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-[10px] font-black text-primary dark:text-primary-foreground border border-primary/10 font-mono shadow-sm">
                                {agent.name[0]}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold truncate text-slate-900 dark:text-slate-100">{agent.name}</p>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-tight">{agent.role}</p>
                            </div>
                            <div className="h-2 w-2 rounded-full bg-success shadow-sm shadow-emerald-500/20" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Live Population */}
            <div className="p-4 border-t border-border">
                <p className="text-[10px] font-semibold text-muted-foreground mb-3">Live Population</p>
                <div data-testid="live-population-panel" className="p-3 rounded-[2.5rem] border border-border bg-muted/30 shadow-inner">
                    <p className="text-xs text-muted-foreground mb-1">Active Cohort (Synthea)</p>
                    <p className="text-2xl font-bold">35,502</p>
                    <div className="flex items-center gap-2 mt-2">
                        <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
                        <span className="text-xs text-muted-foreground">Real-time Verified</span>
                    </div>
                </div>
            </div>
        </aside>
    )
}

function TabLink({ id, activeId, onClick, icon: Icon, label, color = "indigo", testId }: {
    id: TabId,
    activeId: TabId,
    onClick: () => void,
    icon: any,
    label: string,
    color?: "indigo" | "amber" | "emerald" | "violet",
    testId?: string
}) {
    const isActive = id === activeId
    const colorClasses = {
        indigo: isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted",
        amber: isActive ? "bg-warning text-white" : "text-muted-foreground hover:text-foreground hover:bg-muted",
        emerald: isActive ? "bg-success text-white" : "text-muted-foreground hover:text-foreground hover:bg-muted",
        violet: isActive ? "bg-violet-500 text-white" : "text-muted-foreground hover:text-foreground hover:bg-muted",
    }

    return (
        <button
            data-testid={testId}
            onClick={onClick}
            className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-[1.8rem] text-sm font-black italic transition-all active:scale-[0.95] hover:scale-[1.02] shadow-sm hover:shadow-md",
                colorClasses[color]
            )}
        >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
        </button>
    )
}

function AgentItem({ name, role, testId }: { name: string, role: string, testId?: string }) {
    return (
        <div className="flex items-center gap-5 group cursor-default" data-testid={testId}>
            <div className="w-12 h-12 rounded-[1.2rem] bg-white border border-slate-100 flex items-center justify-center text-[12px] font-black text-slate-400 group-hover:border-indigo-600/30 group-hover:text-indigo-600 transition-all shadow-sm group-hover:shadow-premium group-hover:scale-110 font-mono group-hover:-rotate-6">
                {name[0]}
            </div>
            <div className="flex flex-col gap-1">
                <p className="text-[12px] font-black text-slate-900 tracking-tight uppercase leading-none group-hover:translate-x-1 transition-transform">{name}</p>
                <div className="flex items-center gap-3">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{role}</span>
                    <div className="flex items-center gap-1.5 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 shadow-inner">
                        <div className="w-1.5 h-1.5 rounded-full bg-success shadow-[0_0_6px_rgba(16,185,129,0.7)]" />
                        <span className="text-[8px] font-black text-emerald-600 uppercase tracking-tighter">Live</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
