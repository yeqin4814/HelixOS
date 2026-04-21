"use client"

import { motion } from "framer-motion"
import { TriageIncident } from "@/lib/data/triage-data"
import { X, ShieldAlert, GitMerge, MessageSquare, Check, XCircle, AlertTriangle, ArrowUpRight } from "lucide-react"
import { useRouter } from "next/navigation"

interface IncidentPanelProps {
    incident: TriageIncident
    onClose: () => void
}

export function IncidentPanel({ incident, onClose }: IncidentPanelProps) {
    const router = useRouter()
    return (
        <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 480, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-l border-slate-200 bg-slate-50 flex flex-col h-full overflow-hidden shrink-0 shadow-[-10px_0_30px_rgba(0,0,0,0.02)]"
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-white">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-rose-100 rounded-lg text-rose-600">
                        <ShieldAlert className="h-5 w-5" />
                    </div>
                    <div>
                        <div className="font-bold text-slate-900">{incident.id}</div>
                        <div className="text-xs text-slate-500">Source: {incident.source} Agent</div>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 bg-slate-100 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-colors"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Title & Description */}
                <div>
                    <h2 className="text-xl font-heading font-black text-slate-900">{incident.title}</h2>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{incident.description}</p>
                </div>

                {/* Metric Context Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">AI Diagnostic Context</div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <div className="text-xs text-slate-500 mb-1">Failing Metric</div>
                            <div className="font-medium text-slate-900">{incident.metricName}</div>
                        </div>
                        <div>
                            <div className="text-xs text-slate-500 mb-1">Current Value</div>
                            <div className="font-mono font-medium text-rose-600 bg-rose-50 px-2 py-0.5 rounded inline-block">{incident.metricValue}</div>
                        </div>
                        <div className="col-span-2">
                            <div className="text-xs text-slate-500 mb-1">Expected Threshold SLA</div>
                            <div className="font-mono text-sm text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded inline-block">{incident.metricThreshold}</div>
                        </div>
                    </div>
                </div>

                {/* Action Blueprint */}
                <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Triage Blueprint</div>

                    <div className="space-y-2">
                        {incident.lineageNodeId && (
                            <button
                                onClick={() => {
                                    router.push(`/lineage?focus=${incident.lineageNodeId}`);
                                    onClose();
                                }}
                                className="w-full flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:border-primary hover:shadow-sm transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                                        <GitMerge className="h-4 w-4" />
                                    </div>
                                    <div className="text-left">
                                        <div className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">Open Lineage RCA</div>
                                        <div className="text-xs text-slate-500">Trace upstream root cause from {incident.impactedAssetName}</div>
                                    </div>
                                </div>
                                <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-primary transition-colors" />
                            </button>
                        )}

                        <button className="w-full flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:border-primary hover:shadow-sm transition-all group">
                            <div className="flex items-center gap-3">
                                <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                                    <MessageSquare className="h-4 w-4" />
                                </div>
                                <div className="text-left">
                                    <div className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">Create Jira Ticket</div>
                                    <div className="text-xs text-slate-500">Assign to data producer engineering team</div>
                                </div>
                            </div>
                            <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-primary transition-colors" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Sticky Footer Actions */}
            <div className="p-4 border-t border-slate-200 bg-white flex gap-2">
                <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-success text-white rounded-xl font-bold text-sm shadow-sm hover:bg-emerald-600 transition-colors">
                    <Check className="h-4 w-4" /> Resolve
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm shadow-sm hover:bg-slate-200 transition-colors">
                    <AlertTriangle className="h-4 w-4" /> False Positive
                </button>
            </div>
        </motion.div>
    )
}
