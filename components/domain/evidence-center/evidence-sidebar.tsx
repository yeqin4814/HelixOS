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
    ChevronDown
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
export type TabId = "desk" | "canvas" | "sandbox" | "causal" | "governance" | "reporting" | "templates"

interface EvidenceSidebarProps {
    activeTab: TabId
    setActiveTab: (tab: TabId) => void
    stakeholderConfig: any
    onSwitchFocus: () => void
}

export function EvidenceSidebar({
    activeTab,
    setActiveTab,
    stakeholderConfig,
    onSwitchFocus
}: EvidenceSidebarProps) {
    return (
        <aside data-testid="evidence-sidebar" className="w-64 border-r border-border bg-card flex flex-col h-full">
            {/* Domain Focus Header */}
            <div className="p-4 border-b border-border">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Helix OS Node</span>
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
                <h2 className="text-lg font-black text-foreground uppercase tracking-tight leading-none italic">
                    {stakeholderConfig?.label || "Evidence Center"}
                </h2>
                <div className="flex items-center gap-1.5 mt-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter italic">Active Analytics Study</span>
                </div>
            </div>

            {/* Lifecycle Navigation */}
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
                
                {/* 1. PLAN PHASE */}
                <div className="space-y-1.5">
                    <h3 className="px-3 text-[9px] font-black text-muted-foreground/80 uppercase tracking-[0.2em] mb-2 italic">I. Plan & Design</h3>
                    <TabLink
                        id="desk"
                        activeId={activeTab}
                        onClick={() => setActiveTab("desk")}
                        icon={Layers}
                        label="Portfolio Desk"
                        color="amber"
                        testId="tab-gaps"
                    />
                    <TabLink
                        id="canvas"
                        activeId={activeTab}
                        onClick={() => setActiveTab("canvas")}
                        icon={Target}
                        label="Study Canvas"
                        testId="tab-canvas"
                    />
                </div>

                {/* 2. TEST PHASE */}
                <div className="space-y-1.5">
                    <h3 className="px-3 text-[9px] font-black text-muted-foreground/80 uppercase tracking-[0.2em] mb-2 italic">II. Test & Verify</h3>
                    <TabLink
                        id="sandbox"
                        activeId={activeTab}
                        onClick={() => setActiveTab("sandbox")}
                        icon={Database}
                        label="Feasibility Lab"
                        color="emerald"
                        testId="tab-sandbox"
                    />
                </div>

                {/* 3. EXECUTE PHASE */}
                <div className="space-y-1.5">
                    <h3 className="px-3 text-[9px] font-black text-muted-foreground/80 uppercase tracking-[0.2em] mb-2 italic">III. Execute & Valid.</h3>
                    <TabLink
                        id="causal"
                        activeId={activeTab}
                        onClick={() => setActiveTab("causal")}
                        icon={Binary}
                        label="Inference Engine"
                        color="emerald"
                        testId="tab-causal"
                    />
                </div>

                {/* 4. PACKAGE PHASE */}
                <div className="space-y-1.5">
                    <h3 className="px-3 text-[9px] font-black text-muted-foreground/80 uppercase tracking-[0.2em] mb-2 italic">IV. Package & Trust</h3>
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
                        <div key={agent.name} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 group transition-all">
                            <div className="h-8 w-8 rounded-lg bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center text-[10px] font-black text-indigo-600 dark:text-indigo-400 border border-indigo-500/10">
                                {agent.name[0]}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold truncate text-slate-900 dark:text-slate-100">{agent.name}</p>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-tight">{agent.role}</p>
                            </div>
                            <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/20" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Live Population */}
            <div className="p-4 border-t border-border">
                <p className="text-[10px] font-semibold text-muted-foreground mb-3">Live Population</p>
                <div className="p-3 rounded-lg border border-border bg-muted/30">
                    <p className="text-xs text-muted-foreground mb-1">Active Cohort (Synthea)</p>
                    <p className="text-2xl font-bold">35,502</p>
                    <div className="flex items-center gap-2 mt-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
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
        amber: isActive ? "bg-amber-500 text-white" : "text-muted-foreground hover:text-foreground hover:bg-muted",
        emerald: isActive ? "bg-emerald-500 text-white" : "text-muted-foreground hover:text-foreground hover:bg-muted",
        violet: isActive ? "bg-violet-500 text-white" : "text-muted-foreground hover:text-foreground hover:bg-muted",
    }

    return (
        <button
            data-testid={testId}
            onClick={onClick}
            className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all active:scale-[0.98] hover:scale-[1.01]",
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
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]" />
                        <span className="text-[8px] font-black text-emerald-600 uppercase tracking-tighter">Live</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
