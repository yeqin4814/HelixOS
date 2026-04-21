"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { AgenticLineageEvent, MOCK_LINEAGE_EVENTS } from "@/lib/data/lineage-op-data"
import { Network, AlertTriangle, ShieldAlert, Sparkles, Search, ChevronDown, CheckCircle2, Bot, Users } from "lucide-react"
import { cn } from "@/lib/utils"

function ActionTypeBadge({ type }: { type: AgenticLineageEvent["actionType"] }) {
    let icon = <Network className="h-3.5 w-3.5" />
    let color = "bg-blue-50 text-blue-600 border-blue-200"

    if (type === "Impact Scan") {
        icon = <Sparkles className="h-3.5 w-3.5" />
        color = "bg-purple-50 text-purple-600 border-purple-200"
    } else if (type === "Automated RCA") {
        icon = <Bot className="h-3.5 w-3.5" />
        color = "bg-emerald-50 text-emerald-600 border-emerald-200"
    } else if (type === "Risk Propagation") {
        icon = <ShieldAlert className="h-3.5 w-3.5" />
        color = "bg-rose-50 text-rose-600 border-rose-200"
    }

    return (
        <div className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold", color)}>
            {icon}
            {type}
        </div>
    )
}

function SeverityBadge({ severity }: { severity: AgenticLineageEvent["severity"] }) {
    const colors = {
        "Critical": "bg-rose-100 text-rose-800 border-rose-200",
        "High": "bg-orange-100 text-orange-800 border-orange-200",
        "Moderate": "bg-amber-100 text-amber-800 border-amber-200",
        "Low": "bg-slate-100 text-slate-800 border-slate-200"
    }

    return (
        <div className={cn("inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border", colors[severity])}>
            {severity}
        </div>
    )
}

function ResolutionBadge({ automated }: { automated: boolean }) {
    if (automated) {
        return <div className="inline-flex items-center gap-1.5 text-emerald-600 text-xs font-semibold"><CheckCircle2 className="h-4 w-4" /> Agent Resolved</div>
    }
    return <div className="inline-flex items-center gap-1.5 text-amber-600 text-xs font-semibold"><Users className="h-4 w-4" /> Human Review Required</div>
}

export function LineageGrid() {
    const [events, setEvents] = useState(MOCK_LINEAGE_EVENTS)
    const [searchQuery, setSearchQuery] = useState("")
    const [expandedId, setExpandedId] = useState<string | null>(null)

    const filteredEvents = events.filter(e =>
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.targetAsset.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden flex flex-col h-full">
            {/* Toolbar */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search lineage events…"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent w-72 transition-all shadow-sm"
                        />
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-semibold rounded-xl shadow-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
                        <Users className="h-4 w-4 text-warning" /> Pending Review
                    </button>
                </div>
            </div>

            {/* Grid Header */}
            <div className="grid grid-cols-12 gap-4 px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 bg-white">
                <div className="col-span-3">Insight / Anomaly</div>
                <div className="col-span-2">Trigger Asset</div>
                <div className="col-span-2">Action Taken</div>
                <div className="col-span-1">Severity</div>
                <div className="col-span-2">Resolution Status</div>
                <div className="col-span-1 border-l-2 border-slate-100 pl-4 text-center">Impact Hops</div>
                <div className="col-span-1 text-right">Details</div>
            </div>

            {/* Grid Body */}
            <div className="flex-1 overflow-y-auto w-full">
                <div className="divide-y divide-slate-100">
                    {filteredEvents.map((event) => {
                        const isExpanded = expandedId === event.id
                        return (
                            <div key={event.id} className="group">
                                {/* Main Row */}
                                <div
                                    className={cn(
                                        "grid grid-cols-12 gap-4 px-6 py-4 items-center cursor-pointer transition-colors hover:bg-slate-50/80",
                                        isExpanded && "bg-slate-50"
                                    )}
                                    onClick={() => setExpandedId(isExpanded ? null : event.id)}
                                >
                                    <div className="col-span-3 pr-4">
                                        <div className="font-bold text-slate-900 truncate">{event.title}</div>
                                        <div className="text-xs text-slate-500 truncate mt-1 flex items-center gap-1.5">
                                            <AlertTriangle className={cn("h-3 w-3", event.severity === "Critical" ? "text-rose-500" : "text-slate-400")} />
                                            {event.timestamp}
                                        </div>
                                    </div>
                                    <div className="col-span-2">
                                        <div className="bg-slate-100 px-2 py-1 inline-flex rounded text-xs font-mono text-slate-600 truncate border border-slate-200">{event.targetAsset}</div>
                                    </div>
                                    <div className="col-span-2">
                                        <ActionTypeBadge type={event.actionType} />
                                    </div>
                                    <div className="col-span-1">
                                        <SeverityBadge severity={event.severity} />
                                    </div>
                                    <div className="col-span-2">
                                        <ResolutionBadge automated={event.automatedResolution} />
                                    </div>
                                    <div className="col-span-1 border-l-2 border-slate-100 pl-4">
                                        <div className="text-center">
                                            <span className={cn(
                                                "font-black font-mono text-lg",
                                                event.affectedDownstreamNodes > 0 ? "text-rose-600" : "text-slate-300"
                                            )}>{event.affectedDownstreamNodes}</span>
                                        </div>
                                    </div>
                                    <div className="col-span-1 flex justify-end">
                                        <button className={cn(
                                            "p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all",
                                            isExpanded && "bg-slate-200 text-slate-900 rotate-180"
                                        )}>
                                            <ChevronDown className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                {/* Expanded Details Row */}
                                <AnimatePresence>
                                    {isExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden bg-slate-50/50 border-t border-slate-100"
                                        >
                                            <div className="px-6 py-6 pl-[25%] pr-12">
                                                <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm relative overflow-hidden">
                                                    <div className="absolute top-0 right-0 p-4 opacity-5">
                                                        <Network className="h-32 w-32" />
                                                    </div>

                                                    <div className="relative z-10">
                                                        <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                                                            <Sparkles className="h-4 w-4 text-indigo-500" />
                                                            Agent Diagnostic Log
                                                        </h4>
                                                        <p className="text-sm text-slate-600 mb-5 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-100 shadow-inner">
                                                            {event.description}
                                                        </p>

                                                        {event.requiresHumanOverride && (
                                                            <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col gap-3">
                                                                <div className="flex items-start gap-4">
                                                                    <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                                                                    <div>
                                                                        <h5 className="text-sm font-bold text-amber-900">Operator Intervention Required</h5>
                                                                        <p className="text-xs text-amber-800 mt-1">The Sentinel Agent has paused execution due to insufficient permissions or confidence thresholds. Human validation is requested before proceeding.</p>
                                                                    </div>
                                                                </div>
                                                                <div className="flex gap-2 ml-9">
                                                                    <button className="px-3 py-1.5 bg-amber-600 text-white text-xs font-bold rounded-lg shadow-sm hover:bg-amber-700 transition">
                                                                        {event.suggestedOverrideAction || "Acknowledge"}
                                                                    </button>
                                                                    <button className="px-3 py-1.5 bg-white text-amber-700 border border-amber-200 text-xs font-bold rounded-lg hover:bg-amber-100 transition">
                                                                        Train Agent (Allowlist)
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )}
                                                        {event.automatedResolution && !event.requiresHumanOverride && (
                                                            <div className="mt-4 flex gap-2">
                                                                <button className="px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg shadow-sm hover:bg-slate-800 transition">View Corrective Actions</button>
                                                                <button className="px-3 py-1.5 bg-white text-slate-700 border border-slate-200 text-xs font-bold rounded-lg hover:bg-slate-50 transition">Explore Lineage Map</button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
