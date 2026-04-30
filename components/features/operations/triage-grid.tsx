"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { TriageIncident, MOCK_INCIDENTS } from "@/lib/data/triage-data"
import { ShieldAlert, Info, Clock, CheckCircle2, ChevronRight, Activity, Bot, Shield, Briefcase, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

function SeverityBadge({ severity }: { severity: TriageIncident["severity"] }) {
    switch (severity) {
        case "Sev1":
            return (
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-[10px] font-bold uppercase tracking-wider">
                    <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                    Sev1
                </div>
            )
        case "Sev2":
            return (
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-200 text-[10px] font-bold uppercase tracking-wider">
                    <div className="w-1.5 h-1.5 rounded-full bg-warning" />
                    Sev2
                </div>
            )
        case "Sev3":
            return (
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200 text-[10px] font-bold uppercase tracking-wider">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                    Sev3
                </div>
            )
        case "Info":
            return (
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-bold uppercase tracking-wider">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    Info
                </div>
            )
    }
}

function StatusBadge({ status }: { status: TriageIncident["status"] }) {
    switch (status) {
        case "Open":
            return <div className="text-rose-600 flex items-center gap-1.5 text-xs font-semibold"><ShieldAlert className="h-3.5 w-3.5" /> Open</div>
        case "Acknowledged":
            return <div className="text-amber-600 flex items-center gap-1.5 text-xs font-semibold"><Clock className="h-3.5 w-3.5" /> Ack</div>
        case "Resolved":
            return <div className="text-emerald-600 flex items-center gap-1.5 text-xs font-semibold"><CheckCircle2 className="h-3.5 w-3.5" /> Done</div>
    }
}

function AgentBadge({ source }: { source: TriageIncident["source"] }) {
    let icon = <Bot className="h-3 w-3" />
    let color = "bg-primary/10 text-primary border-primary/20"

    if (source === "Watchman") { icon = <Activity className="h-3 w-3" />; color = "bg-purple-50 text-purple-600 border-purple-200" }
    if (source === "Sentinel") { icon = <Shield className="h-3 w-3" />; color = "bg-indigo-50 text-indigo-600 border-indigo-200" }
    if (source === "Auditor") { icon = <Zap className="h-3 w-3" />; color = "bg-blue-50 text-blue-600 border-blue-200" }
    if (source === "Broker") { icon = <Briefcase className="h-3 w-3" />; color = "bg-teal-50 text-teal-600 border-teal-200" }

    return (
        <div className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded flex-shrink-0 border text-[10px] font-bold", color)}>
            {icon}
            {source}
        </div>
    )
}

interface TriageGridProps {
    onSelectIncident: (incident: TriageIncident) => void
    selectedId?: string
}

export function TriageGrid({ onSelectIncident, selectedId }: TriageGridProps) {
    const [incidents, setIncidents] = useState(MOCK_INCIDENTS)

    return (
        <div className="h-full flex flex-col">
            {/* Toolbar */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-2">
                <div className="flex gap-2">
                    <button className="px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-sm hover:bg-slate-800 transition-colors">All Types</button>
                    <button className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-xs font-medium rounded-lg shadow-sm hover:bg-slate-50 transition-colors">Watchman Only</button>
                    <button className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-xs font-medium rounded-lg shadow-sm hover:bg-slate-50 transition-colors">Sentinel Only</button>
                </div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{incidents.length} Incidents Active</div>
            </div>

            {/* Grid Header */}
            <div className="grid grid-cols-12 gap-4 px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <div className="col-span-1">Severity</div>
                <div className="col-span-1">Status</div>
                <div className="col-span-4">Incident Title</div>
                <div className="col-span-2">Source / Agent</div>
                <div className="col-span-3">Impacted Asset</div>
                <div className="col-span-1 text-right">Time</div>
            </div>

            {/* Grid Body */}
            <div className="flex-1 overflow-y-auto no-scrollbar space-y-1 py-2">
                {incidents.map((incident) => {
                    const isSelected = selectedId === incident.id
                    return (
                        <motion.div
                            key={incident.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            onClick={() => onSelectIncident(incident)}
                            className={cn(
                                "grid grid-cols-12 gap-4 px-4 py-3 items-center rounded-lg cursor-pointer transition-all duration-200 border border-transparent",
                                isSelected
                                    ? "bg-primary/5 border-primary/20 shadow-sm"
                                    : "hover:bg-slate-50 hover:border-slate-200"
                            )}
                        >
                            <div className="col-span-1"><SeverityBadge severity={incident.severity} /></div>
                            <div className="col-span-1"><StatusBadge status={incident.status} /></div>
                            <div className="col-span-4">
                                <div className="font-semibold text-slate-900 truncate pr-4">{incident.title}</div>
                                <div className="text-xs text-slate-500 truncate mt-0.5">{incident.id}</div>
                            </div>
                            <div className="col-span-2"><AgentBadge source={incident.source} /></div>
                            <div className="col-span-3">
                                <div className="text-sm font-medium text-slate-700 truncate">{incident.impactedAssetName}</div>
                            </div>
                            <div className="col-span-1 flex items-center justify-end gap-2 text-xs text-slate-400">
                                {incident.timestamp}
                                <ChevronRight className={cn("h-4 w-4 transition-transform", isSelected ? "text-primary translate-x-1" : "text-slate-300")} />
                            </div>
                        </motion.div>
                    )
                })}
            </div>
        </div>
    )
}
