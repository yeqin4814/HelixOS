"use client"

import { useState } from "react"
import { ShieldAlert, Inbox, CheckCircle2, Clock, AlertTriangle, PlayCircle, FileWarning } from "lucide-react"
import { TriageGrid } from "@/components/domain/operations/triage-grid"
import { IncidentPanel } from "@/components/domain/operations/incident-panel"
import { AutomatedPlaybooks } from "@/components/domain/operations/automated-playbooks"
import { ExceptionConsole } from "@/components/domain/operations/exception-console"
import { ContextTriage } from "@/components/domain/semantic/context-triage"
import { ModelGovernance } from "@/components/domain/semantic/model-governance"
import { MemoryTrace } from "@/components/domain/semantic/memory-trace"
import { TriageIncident } from "@/lib/triage-data"
import { AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { Layers, Database, History } from "lucide-react"
import { PersonaGuard } from "@/components/shell/persona-guard"
import { PageHeader } from "@/components/ui/page-header"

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
                        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-100/50 rounded-xl p-3 px-4 flex items-center gap-4 shadow-sm transition-all hover:bg-rose-100/50">
                            <div className="p-2 bg-rose-100 dark:bg-rose-900 rounded-lg text-rose-600 dark:text-rose-400">
                                <ShieldAlert className="h-5 w-5" />
                            </div>
                            <div>
                                <div className="text-2xl font-black text-rose-950 dark:text-rose-100 font-mono leading-none">2</div>
                                <div className="text-[10px] font-bold uppercase tracking-widest text-rose-600/80 mt-1.5">Sev1 Open</div>
                            </div>
                        </div>
                        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-100/50 rounded-xl p-3 px-4 flex items-center gap-4 shadow-sm transition-all hover:bg-amber-100/50">
                            <div className="p-2 bg-amber-100 dark:bg-amber-900 rounded-lg text-amber-600 dark:text-amber-400">
                                <Clock className="h-5 w-5" />
                            </div>
                            <div>
                                <div className="text-2xl font-black text-amber-950 dark:text-amber-100 font-mono leading-none">5</div>
                                <div className="text-[10px] font-bold uppercase tracking-widest text-amber-600/80 mt-1.5">SLA At Risk</div>
                            </div>
                        </div>
                        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100/50 rounded-xl p-3 px-4 flex items-center gap-4 shadow-sm transition-all hover:bg-emerald-100/50">
                            <div className="p-2 bg-emerald-100 dark:bg-emerald-900 rounded-lg text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="h-5 w-5" />
                            </div>
                            <div>
                                <div className="text-2xl font-black text-emerald-950 dark:text-emerald-100 font-mono leading-none">12</div>
                                <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-600/80 mt-1.5">Resolved (24h)</div>
                            </div>
                        </div>
                    </div>
                </PageHeader>

                {/* Tab Navigation */}
                <div className="flex items-center gap-2 mb-4 border-b border-border pb-px" role="tablist">
                    <button
                        role="tab"
                        aria-label="Active Incidents (Sev1/Sev2/Sev3)"
                        aria-selected={activeTab === "incidents"}
                        onClick={() => setActiveTab("incidents")}
                        className={cn("px-4 py-2 border-b-2 text-sm font-bold transition-all flex items-center gap-2", activeTab === "incidents" ? "border-amber-500 text-amber-600 dark:text-amber-400" : "border-transparent text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600")}
                    >
                        <AlertTriangle className="h-4 w-4" />
                        <h2 className="text-sm">Active Incidents (Sev1/Sev2/Sev3)</h2>
                    </button>
                    <button
                        role="tab"
                        aria-label="Exception Console"
                        aria-selected={activeTab === "exceptions"}
                        onClick={() => setActiveTab("exceptions")}
                        className={cn("px-4 py-2 border-b-2 text-sm font-bold transition-all flex items-center gap-2", activeTab === "exceptions" ? "border-indigo-500 text-indigo-600 dark:text-indigo-400" : "border-transparent text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600")}
                    >
                        <FileWarning className="h-4 w-4" />
                        Exception Console
                    </button>
                    <button
                        role="tab"
                        aria-label="Automated Playbooks"
                        aria-selected={activeTab === "playbooks"}
                        onClick={() => setActiveTab("playbooks")}
                        className={cn("px-4 py-2 border-b-2 text-sm font-bold transition-all flex items-center gap-2", activeTab === "playbooks" ? "border-emerald-500 text-emerald-600 dark:text-emerald-400" : "border-transparent text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600")}
                    >
                        <PlayCircle className="h-4 w-4" />
                        Automated Playbooks
                    </button>

                    <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-2" />

                    <button
                        role="tab"
                        aria-label="Context Engineering"
                        aria-selected={activeTab === "semantic-context"}
                        onClick={() => setActiveTab("semantic-context")}
                        className={cn("px-4 py-2 border-b-2 text-sm font-bold transition-all flex items-center gap-2", activeTab === "semantic-context" ? "border-indigo-500 text-indigo-600 dark:text-indigo-400" : "border-transparent text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600")}
                    >
                        <Layers className="h-4 w-4" />
                        Context Hub
                    </button>
                    <button
                        role="tab"
                        aria-label="Model Governance"
                        aria-selected={activeTab === "semantic-models"}
                        onClick={() => setActiveTab("semantic-models")}
                        className={cn("px-4 py-2 border-b-2 text-sm font-bold transition-all flex items-center gap-2", activeTab === "semantic-models" ? "border-indigo-500 text-indigo-600 dark:text-indigo-400" : "border-transparent text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600")}
                    >
                        <Database className="h-4 w-4" />
                        Model Governance
                    </button>
                    <button
                        role="tab"
                        aria-label="Memory Trace"
                        aria-selected={activeTab === "semantic-memory"}
                        onClick={() => setActiveTab("semantic-memory")}
                        className={cn("px-4 py-2 border-b-2 text-sm font-bold transition-all flex items-center gap-2", activeTab === "semantic-memory" ? "border-indigo-500 text-indigo-600 dark:text-indigo-400" : "border-transparent text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600")}
                    >
                        <History className="h-4 w-4" />
                        Memory Trace
                    </button>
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
