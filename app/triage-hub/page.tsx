"use client"

import { useState } from "react"
import { ShieldAlert, Inbox, CheckCircle2, Clock, AlertTriangle, PlayCircle, FileWarning, Layers, Database, History } from "lucide-react"
import dynamic from "next/dynamic"
import { TriageIncident } from "@/lib/data/triage-data"
import { AnimatePresence, motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { PersonaGuard } from "@/components/layout/persona-guard"
import { PageHeader } from "@/components/atomic/page-header"

// Dynamic imports for improved page load performance
const TriageGrid = dynamic(() => import("@/components/features/operations/triage-grid").then(mod => mod.TriageGrid), { ssr: false });
const IncidentPanel = dynamic(() => import("@/components/features/operations/incident-panel").then(mod => mod.IncidentPanel), { ssr: false });
const AutomatedPlaybooks = dynamic(() => import("@/components/features/operations/automated-playbooks").then(mod => mod.AutomatedPlaybooks), { ssr: false });
const ExceptionConsole = dynamic(() => import("@/components/features/operations/exception-console").then(mod => mod.ExceptionConsole), { ssr: false });
const ContextTriage = dynamic(() => import("@/components/features/semantic/context-triage").then(mod => mod.ContextTriage), { ssr: false });
const ModelGovernance = dynamic(() => import("@/components/features/semantic/model-governance").then(mod => mod.ModelGovernance), { ssr: false });
const MemoryTrace = dynamic(() => import("@/components/features/semantic/memory-trace").then(mod => mod.MemoryTrace), { ssr: false });

export default function TriageHubPage() {
    const [selectedIncident, setSelectedIncident] = useState<TriageIncident | null>(null)
    const [activeTab, setActiveTab] = useState<"incidents" | "exceptions" | "playbooks" | "semantic-context" | "semantic-models" | "semantic-memory">("incidents")

    return (
        <PersonaGuard requiredRole="operations_lead">
            <div className="flex flex-col h-[calc(100vh-theme(spacing.20))]">
                <PageHeader
                    title="Triage"
                    secondaryTitle="Hub"
                    description="Enterprise orchestration of active incidents, automated playbooks, and exception remediation workflows."
                    badge="Incident Control"
                    badgeVariant="amber"
                    icon={Inbox}
                >
                {/* Rollup Metrics */}
                <div className="flex gap-4">
                    <div className="glass rounded-[2rem] p-4 px-6 flex items-center gap-5 shadow-premium border-rose-500/10 dark:border-rose-400/10 transition-all hover:bg-rose-500/5 group cursor-pointer animate-in fade-in slide-in-from-left duration-500">
                        <div className="p-3 bg-rose-500/10 dark:bg-rose-400/10 rounded-2xl text-rose-600 dark:text-rose-400 group-hover:scale-110 transition-transform duration-500">
                            <ShieldAlert className="h-6 w-6" />
                        </div>
                        <div>
                            <div className="text-3xl font-black text-rose-600 dark:text-rose-400 font-fira leading-none tracking-tighter">2</div>
                            <div className="text-[9px] font-black uppercase tracking-[0.2em] text-rose-600/60 mt-2 font-fira">Sev1 Open</div>
                        </div>
                    </div>
                    <div className="glass rounded-[2rem] p-4 px-6 flex items-center gap-5 shadow-premium border-amber-500/10 dark:border-amber-400/10 transition-all hover:bg-amber-500/5 group cursor-pointer animate-in fade-in slide-in-from-left duration-700">
                        <div className="p-3 bg-amber-500/10 dark:bg-amber-400/10 rounded-2xl text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform duration-500">
                            <Clock className="h-6 w-6" />
                        </div>
                        <div>
                            <div className="text-3xl font-black text-amber-600 dark:text-amber-400 font-fira leading-none tracking-tighter">5</div>
                            <div className="text-[9px] font-black uppercase tracking-[0.2em] text-amber-600/60 mt-2 font-fira">SLA At Risk</div>
                        </div>
                    </div>
                    <div className="glass rounded-[2rem] p-4 px-6 flex items-center gap-5 shadow-premium border-emerald-500/10 dark:border-emerald-400/10 transition-all hover:bg-emerald-500/5 group cursor-pointer animate-in fade-in slide-in-from-left duration-1000">
                        <div className="p-3 bg-emerald-500/10 dark:bg-emerald-400/10 rounded-2xl text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform duration-500">
                            <CheckCircle2 className="h-6 w-6" />
                        </div>
                        <div>
                            <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 font-fira leading-none tracking-tighter">12</div>
                            <div className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-600/60 mt-2 font-fira">Resolved (24h)</div>
                        </div>
                    </div>
                </div>
                </PageHeader>

                {/* Tab Navigation */}
                <div className="flex items-center gap-1.5 bg-muted/20 p-1.5 rounded-2xl border border-border/30 w-fit mb-6 ml-6">
                    {(["incidents", "exceptions", "playbooks", "semantic-context", "semantic-models", "semantic-memory"] as const).map((tab) => {
                        const isActive = activeTab === tab
                        const label = tab === "incidents" ? "Active Incidents" : 
                                      tab === "exceptions" ? "Exceptions" : 
                                      tab === "playbooks" ? "Playbooks" : 
                                      tab === "semantic-context" ? "Context Hub" : 
                                      tab === "semantic-models" ? "Model Gov" : "Memory Trace"
                        const icon = tab === "incidents" ? <AlertTriangle className="h-3.5 w-3.5" /> : 
                                     tab === "exceptions" ? <FileWarning className="h-3.5 w-3.5" /> : 
                                     tab === "playbooks" ? <PlayCircle className="h-3.5 w-3.5" /> : 
                                     tab === "semantic-context" ? <Layers className="h-3.5 w-3.5" /> : 
                                     tab === "semantic-models" ? <Database className="h-3.5 w-3.5" /> : <History className="h-3.5 w-3.5" />
                        
                        return (
                            <button
                                key={tab}
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => setActiveTab(tab)}
                                className={cn(
                                    "relative px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 font-fira group overflow-hidden",
                                    isActive 
                                        ? "text-primary dark:text-white" 
                                        : "text-muted-foreground/60 hover:text-muted-foreground"
                                )}
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="activeTriageTab"
                                        className="absolute inset-0 bg-background dark:bg-primary shadow-premium rounded-xl z-0"
                                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                    />
                                )}
                                <span className="relative z-10 flex items-center gap-2.5">
                                    <div className={cn("transition-transform duration-300 group-hover:scale-110", isActive && "scale-110")}>
                                        {icon}
                                    </div>
                                    {label}
                                </span>
                            </button>
                        )
                    })}
                </div>

                {/* Main Workspace (Grid + Split Pane) */}
                <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm rounded-2xl overflow-hidden flex relative">
                    {activeTab === "incidents" && (
                        <>
                            <div className="flex-1 overflow-hidden p-6 relative">
                                <TriageGrid
                                    onSelectIncident={setSelectedIncident}
                                    selectedId={selectedIncident?.id}
                                />
                            </div>

                            <AnimatePresence>
                                {selectedIncident && (
                                    <IncidentPanel
                                        incident={selectedIncident}
                                        onClose={() => setSelectedIncident(null)}
                                    />
                                )}
                            </AnimatePresence>
                        </>
                    )}

                    {activeTab === "exceptions" && (
                        <div className="flex-1 overflow-hidden p-4">
                            <ExceptionConsole />
                        </div>
                    )}

                    {activeTab === "playbooks" && (
                        <div className="flex-1 overflow-hidden p-4">
                            <AutomatedPlaybooks />
                        </div>
                    )}

                    {activeTab === "semantic-context" && (
                        <div className="flex-1 overflow-hidden">
                            <ContextTriage />
                        </div>
                    )}

                    {activeTab === "semantic-models" && (
                        <div className="flex-1 overflow-hidden">
                            <ModelGovernance />
                        </div>
                    )}

                    {activeTab === "semantic-memory" && (
                        <div className="flex-1 overflow-hidden">
                            <MemoryTrace />
                        </div>
                    )}
                </div>
            </div>
        </PersonaGuard >
    )
}
