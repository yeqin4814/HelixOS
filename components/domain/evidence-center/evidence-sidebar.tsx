"use client"

import React from "react"
import {
    Target,
    Database,
    FileText as FileTextIcon,
    Layers,
    Binary,
    FileCheck,
    Rocket,
    Repeat,
    Activity,
    Terminal
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type TabId = "canvas" | "sandbox" | "templates" | "gaps" | "causal" | "reporting"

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
        <div className="w-52 border-r border-border bg-card flex flex-col shadow-sm h-full overflow-y-auto">
            <div className="px-3 py-4 space-y-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2">
                        <Rocket className="h-3.5 w-3.5 text-indigo-600" />
                        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                            {stakeholderConfig.label} Focus
                        </h2>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            data-testid="switch-focus-button"
                            onClick={onSwitchFocus}
                            className="h-5 w-5 text-muted-foreground hover:text-indigo-600"
                            title="Switch focus"
                        >
                            <Repeat className="h-3.5 w-3.5" />
                            <span className="sr-only">Switch focus</span>
                        </Button>
                    </div>
                    <p className="text-xs font-bold text-foreground tracking-tight">Active Strategic Objective</p>
                </div>

                <nav className="space-y-1">
                    <TabLink
                        id="canvas"
                        activeId={activeTab}
                        onClick={() => setActiveTab("canvas")}
                        icon={Target}
                        label="Study Canvas"
                        testId="tab-canvas"
                    />
                    <TabLink
                        id="sandbox"
                        activeId={activeTab}
                        onClick={() => setActiveTab("sandbox")}
                        icon={Database}
                        label="Data Sandbox"
                        testId="tab-sandbox"
                    />
                    <TabLink
                        id="templates"
                        activeId={activeTab}
                        onClick={() => setActiveTab("templates")}
                        icon={FileTextIcon}
                        label="Protocol Library"
                        testId="tab-templates"
                    />
                    <TabLink
                        id="gaps"
                        activeId={activeTab}
                        onClick={() => setActiveTab("gaps")}
                        icon={Layers}
                        label="Evidence Gap Hub"
                        color="amber"
                        testId="tab-gaps"
                    />
                    <TabLink
                        id="causal"
                        activeId={activeTab}
                        onClick={() => setActiveTab("causal")}
                        icon={Binary}
                        label="Causal Inference"
                        color="emerald"
                        testId="tab-causal"
                    />
                    <TabLink
                        id="reporting"
                        activeId={activeTab}
                        onClick={() => setActiveTab("reporting")}
                        icon={Terminal}
                        label="Reporting Terminal"
                        color="violet"
                        testId="tab-reporting"
                    />
                </nav>

                <div className="space-y-4 pt-4 border-t border-border">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Collaborating Agents</h3>
                    <div className="space-y-2">
                        {(stakeholderConfig?.type === 'regulator'
                            ? [{ name: "Scribe", role: "Documentation" }, { name: "Analyst", role: "Biostatistics" }]
                            : [{ name: "Scribe", role: "Documentation" }, { name: "Analyst", role: "Research" }]
                        ).map((agent) => (
                            <AgentItem key={agent.name} name={agent.name} />
                        ))}
                    </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-border">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Live Pool</h3>
                    <div className="p-3 rounded-xl bg-muted/50 border border-border space-y-1">
                        <div className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">Total N-Count</div>
                        <div className="text-lg font-bold text-foreground tracking-tighter">35,502</div>
                        <div className="flex items-center gap-1">
                            <Activity className="h-2 w-2 text-emerald-500" />
                            <span className="text-[7px] font-bold text-emerald-600 uppercase">Streaming Certified</span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-auto p-4 border-t border-border bg-muted/30" />
        </div>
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
        indigo: isActive ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20" : "text-muted-foreground hover:text-indigo-600 hover:bg-muted",
        amber: isActive ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" : "text-muted-foreground hover:text-amber-600 hover:bg-muted",
        emerald: isActive ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" : "text-muted-foreground hover:text-emerald-600 hover:bg-muted",
        violet: isActive ? "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20" : "text-muted-foreground hover:text-violet-600 hover:bg-muted",
    }

    return (
        <button
            data-testid={testId}
            onClick={onClick}
            className={cn(
                "w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-xl transition-all border border-transparent",
                colorClasses[color]
            )}
        >
            <Icon className="h-4 w-4" />
            {label}
        </button>
    )
}

function AgentItem({ name }: { name: string }) {
    return (
        <div className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-lg bg-muted border border-border flex items-center justify-center text-[10px] font-bold text-muted-foreground group-hover:border-indigo-300 transition-colors font-mono">
                {name[0]}
            </div>
            <div>
                <p className="text-[10px] font-bold text-foreground">{name}</p>
                <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[8px] font-black text-muted-foreground uppercase tracking-tighter">Ready</span>
                </div>
            </div>
        </div>
    )
}
