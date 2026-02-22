"use client"

import { useState } from "react"
import { Network, Activity, Zap, ShieldCheck, Search, Info, AlertTriangle, PlayCircle, Eye, History, X, ChevronRight } from "lucide-react"
import { LineageDAG } from "@/components/domain/operations/lineage-dag"
import { LifecycleSourceSelector } from "@/components/domain/operations/lifecycle-source-selector"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useRouter } from "next/navigation"
import { useToast } from "@/components/ui/toast"
import Link from "next/link"

type LineageMode = "MONITOR" | "RCA" | "PREDICTIVE" | "VERIFY"

export default function LineagePage() {
    const [mode, setMode] = useState<LineageMode>("MONITOR")
    const [focusedAssetId, setFocusedAssetId] = useState<string | null>(null)
    const [isPanelVisible, setIsPanelVisible] = useState(true)
    const router = useRouter()
    const { showToast } = useToast()

    const modes = [
        { id: "MONITOR", label: "Monitoring", icon: Activity, desc: "Real-time health & flow" },
        { id: "RCA", label: "Root Cause", icon: Search, desc: "Identify failure origin" },
        { id: "PREDICTIVE", label: "Predictive", icon: Zap, desc: "Impact analysis simulation" },
        { id: "VERIFY", label: "Verification", icon: ShieldCheck, desc: "Human-in-the-loop audit", badge: 3 },
    ]

    const handleIncidentClick = (assetId: string) => {
        setMode("RCA")
        showToast({
            title: "Analysis Context Set",
            description: `Now investigating failure path for node ${assetId}.`,
            type: "info"
        })
    }

    const handleExport = () => {
        showToast({
            title: "Exporting DAG",
            description: "Lineage architecture is being prepared for bundle export…",
            type: "success"
        })
    }

    return (
        <div className="flex h-[calc(100vh-4rem)] bg-slate-50/50">
            {/* Left Sidebar: Mode Selection & Quick Info */}
            <aside className="w-80 border-r border-slate-200 bg-white flex flex-col shrink-0">
                <div className="p-6 border-b border-slate-100 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-indigo-500 shadow-lg shadow-indigo-500/20 flex items-center justify-center text-white">
                        <Network className="h-6 w-6" />
                    </div>
                    <div>
                        <h1 className="text-xl font-black tracking-tight text-slate-900">Lineage Engine</h1>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Operations Control</p>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {modes.map((m) => (
                        <button
                            key={m.id}
                            onClick={() => {
                                setMode(m.id as LineageMode)
                                setIsPanelVisible(true)
                            }}
                            className={cn(
                                "w-full text-left p-4 rounded-2xl transition-[background-color,border-color,color,box-shadow,transform] duration-200 border group relative",
                                mode === m.id
                                    ? "bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-600/20 scale-[1.02] z-10"
                                    : "bg-white border-transparent hover:border-slate-200 text-slate-600 hover:bg-slate-50"
                            )}
                        >
                            <div className="flex items-center justify-between mb-1">
                                <m.icon className={cn("h-5 w-5", mode === m.id ? "text-white" : "text-indigo-500")} />
                                {m.badge && (
                                    <Badge variant="destructive" className="h-5 min-w-[20px] px-1 font-bold text-[10px]">
                                        {m.badge}
                                    </Badge>
                                )}
                            </div>
                            <div className="font-bold text-sm leading-tight">{m.label}</div>
                            <div className={cn("text-[10px] opacity-70 leading-tight mt-1", mode === m.id ? "text-indigo-100" : "text-slate-400")}>
                                {m.desc}
                            </div>
                            {mode === m.id && (
                                <div className="absolute top-1/2 -right-1 h-3 w-3 bg-indigo-600 rotate-45 transform -translate-y-1/2 rounded-sm" />
                            )}
                        </button>
                    ))}

                    <div className="pt-6 mt-6 border-t border-slate-100">
                        <LifecycleSourceSelector
                            activeId={focusedAssetId}
                            onSelectSource={(id) => {
                                setFocusedAssetId(id)
                            }}
                        />
                        <div className="mt-4 px-2 space-y-3">
                            <div className="flex items-center justify-between px-2.5 py-2 bg-slate-50 rounded-xl border border-slate-100">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Context</span>
                                <span data-testid="focused-id-display" className="text-[10px] font-black text-indigo-600 px-2 py-0.5 bg-indigo-50/50 rounded-md border border-indigo-100 tabular-nums">
                                    {focusedAssetId || 'Global View'}
                                </span>
                            </div>

                            <button
                                type="button"
                                data-testid="clear-focus-btn"
                                disabled={!focusedAssetId}
                                className={cn(
                                    "w-full text-[9px] font-black uppercase tracking-widest h-8 flex items-center justify-center rounded-xl transition-all gap-2 focus-visible:ring-2 focus-visible:ring-indigo-500 outline-none shadow-sm",
                                    focusedAssetId
                                        ? "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                                        : "bg-slate-50 text-slate-300 border-transparent cursor-not-allowed opacity-50"
                                )}
                                onClick={() => setFocusedAssetId(null)}
                            >
                                <X className="h-3 w-3" />
                                Clear Focus
                            </button>
                        </div>
                    </div>

                    <div className="pt-6 mt-6 border-t border-slate-100">
                        <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 px-2">Active Incidents</h2>
                        <div className="space-y-2 px-1">
                            <button
                                type="button"
                                className="w-full flex flex-col gap-1.5 p-3 rounded-2xl bg-white border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/10 transition-all text-left group"
                                onClick={() => handleIncidentClick("1")}
                            >
                                <div className="flex items-center justify-between w-full">
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                                        <span className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">Patient_EMR Drift</span>
                                    </div>
                                    <ChevronRight className="h-3 w-3 text-slate-300 group-hover:text-indigo-400 transition-all group-hover:translate-x-0.5" />
                                </div>
                                <p className="text-[10px] text-slate-500 leading-relaxed font-medium">Schema divergence detected in 3 upstream nodes.</p>
                            </button>

                            <Link href="/lineage/impact-report/4" className="block">
                                <div className="w-full flex flex-col gap-1.5 p-3 rounded-2xl bg-white border border-slate-100 hover:border-amber-200 hover:bg-amber-50/10 transition-all text-left group">
                                    <div className="flex items-center justify-between w-full">
                                        <div className="flex items-center gap-2">
                                            <div className="h-2 w-2 rounded-full bg-amber-500" />
                                            <span className="text-xs font-bold text-slate-900 group-hover:text-amber-700 transition-colors">Delayed Feed: Claims</span>
                                        </div>
                                        <ChevronRight className="h-3 w-3 text-slate-300 group-hover:text-amber-400 transition-all group-hover:translate-x-0.5" />
                                    </div>
                                    <p className="text-[10px] text-slate-500 leading-relaxed font-medium">Claims_Aggregator is 34 mins late. 12 products impacted.</p>
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                        <div className="flex items-center gap-2 mb-2">
                            <Info className="h-3.5 w-3.5 text-slate-400" />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Node Status</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="flex items-center gap-2 text-[10px] font-medium text-slate-600">
                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Healthy
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-medium text-slate-600">
                                <div className="h-1.5 w-1.5 rounded-full bg-rose-500" /> Failed
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-medium text-slate-600">
                                <div className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Latency
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-medium text-slate-600">
                                <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" /> Predictive
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Area: Workspace & Overlays */}
            <div className="flex-1 flex flex-col relative overflow-hidden">
                {/* Workspace Header */}
                <div className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md flex items-center justify-between px-8 shrink-0 z-20">
                    <div className="flex items-center gap-4">
                        <Badge variant="outline" className="text-[10px] font-bold tracking-widest uppercase py-1 border-slate-200">
                            Current Mode: {mode}
                        </Badge>
                        <Separator orientation="vertical" className="h-4" />
                        <div className="flex items-center gap-8 px-4">
                            <div className="flex items-center gap-3 group px-2 py-1 rounded-lg hover:bg-slate-50 transition-colors">
                                <div className="p-1.5 bg-indigo-50 rounded-md">
                                    <Activity className="h-3 w-3 text-indigo-500" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter leading-none mb-1">Active Agents</span>
                                    <span className="text-xs font-black text-slate-900 tabular-nums leading-none">12</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 group px-2 py-1 rounded-lg hover:bg-slate-50 transition-colors">
                                <div className="p-1.5 bg-emerald-50 rounded-md">
                                    <ShieldCheck className="h-3 w-3 text-emerald-500" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter leading-none mb-1">Auto-Resolved</span>
                                    <span className="text-xs font-black text-slate-900 tabular-nums leading-none">84%</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 group px-2 py-1 rounded-lg hover:bg-slate-50 transition-colors">
                                <div className="p-1.5 bg-rose-50 rounded-md">
                                    <AlertTriangle className="h-3 w-3 text-rose-500" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter leading-none mb-1">Anomalies</span>
                                    <span className="text-xs font-black text-rose-600 tabular-nums leading-none">3</span>
                                </div>
                            </div>
                        </div>
                        <Separator orientation="vertical" className="h-4" />
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                            <History className="h-4 w-4" />
                            Showing Real-time Flow
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-9 px-4 rounded-xl text-xs font-bold text-slate-600"
                            onClick={handleExport}
                        >
                            Export DAG
                        </Button>
                        <Link href="/lineage/audit">
                            <Button size="sm" className="h-9 px-4 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 shadow-md">
                                Run Global Audit
                            </Button>
                        </Link>
                        {!isPanelVisible && mode !== "MONITOR" && (
                            <Button
                                size="sm"
                                variant="outline"
                                className="h-9 px-4 rounded-xl text-xs font-bold border-indigo-200 text-indigo-600 hover:bg-indigo-50 animate-in fade-in zoom-in duration-300"
                                onClick={() => setIsPanelVisible(true)}
                            >
                                <Eye className="h-3.5 w-3.5 mr-2" />
                                Show {mode} Panel
                            </Button>
                        )}
                    </div>
                </div>

                {/* The Graph */}
                <div className="flex-1 z-10">
                    <LineageDAG mode={mode} focusedAssetId={focusedAssetId} />
                </div>

                {/* Mode-Specific Context Panels (Floating) */}
                <div className="absolute bottom-8 right-8 z-30 w-96">
                    {isPanelVisible && mode === "RCA" && (
                        <div className="bg-white/95 backdrop-blur-xl rounded-2xl border border-slate-200 shadow-2xl p-6 animate-in slide-in-from-bottom-5 duration-300 relative group">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Close panel"
                                className="absolute top-2 right-2 h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => setIsPanelVisible(false)}
                            >
                                <X className="h-3.5 w-3.5 text-slate-400" />
                            </Button>
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="p-1.5 bg-rose-100 rounded-lg text-rose-600">
                                        <AlertTriangle className="h-4 w-4" />
                                    </div>
                                    <h3 className="font-bold text-slate-900 text-balance">RCA Analysis</h3>
                                </div>
                            </div>
                            <p className="text-xs text-slate-500 mb-4 leading-relaxed font-medium">
                                Automated agent has traced the failure to <span className="text-slate-900 font-bold">Patient_EMR_Source</span>. Drift began 4:12 PM.
                            </p>
                            <div className="space-y-2 mb-5">
                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                                    <span className="text-[11px] font-bold text-slate-600">Confidence Score</span>
                                    <span className="text-xs font-black text-indigo-600">92%</span>
                                </div>
                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                                    <span className="text-[11px] font-bold text-slate-600">Affected Downstream</span>
                                    <span className="text-xs font-black text-rose-600">4 Assets</span>
                                </div>
                            </div>
                            <Button
                                className="w-full bg-indigo-600 hover:bg-indigo-700 h-10 rounded-xl font-bold text-sm"
                                onClick={() => showToast({ title: "Fix Initiated", description: "Transformation v2.1 deployment sequence started.", type: "success" })}
                            >
                                Initiate Automated Fix
                            </Button>
                        </div>
                    )}

                    {isPanelVisible && mode === "PREDICTIVE" && (
                        <div className="bg-white/95 backdrop-blur-xl rounded-2xl border border-indigo-200 shadow-2xl p-6 animate-in slide-in-from-bottom-5 duration-300 relative group">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Close panel"
                                className="absolute top-2 right-2 h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => setIsPanelVisible(false)}
                            >
                                <X className="h-3.5 w-3.5 text-slate-400" />
                            </Button>
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="p-1.5 bg-amber-100 rounded-lg text-amber-600">
                                        <Zap className="h-4 w-4" />
                                    </div>
                                    <h3 className="font-bold text-slate-900 text-balance">Impact Simulation</h3>
                                </div>
                                <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none">Active SIM</Badge>
                            </div>
                            <p className="text-xs text-slate-500 mb-4 leading-relaxed font-medium">
                                Simulating migration of <span className="text-slate-900 font-bold">Oncology_Gold_Standard</span> to v3.0.0.
                            </p>
                            <div className="grid grid-cols-2 gap-3 mb-5">
                                <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100 flex flex-col">
                                    <span className="text-[9px] font-bold text-amber-600 uppercase tracking-tighter">Broken Links</span>
                                    <span className="text-lg font-black text-amber-900">14</span>
                                </div>
                                <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100 flex flex-col">
                                    <span className="text-[9px] font-bold text-amber-600 uppercase tracking-tighter">Risky Nodes</span>
                                    <span className="text-lg font-black text-amber-900">8</span>
                                </div>
                            </div>
                            <Link href="/lineage/impact-report/2">
                                <Button className="w-full bg-amber-600 hover:bg-amber-700 h-10 rounded-xl font-bold text-sm">Download Impact Report</Button>
                            </Link>
                        </div>
                    )}

                    {isPanelVisible && mode === "VERIFY" && (
                        <div className="bg-white/95 backdrop-blur-xl rounded-2xl border border-emerald-200 shadow-2xl p-6 animate-in slide-in-from-bottom-5 duration-300 relative group">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Close panel"
                                className="absolute top-2 right-2 h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => setIsPanelVisible(false)}
                            >
                                <X className="h-3.5 w-3.5 text-slate-400" />
                            </Button>
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="p-1.5 bg-emerald-100 rounded-lg text-emerald-600">
                                        <ShieldCheck className="h-4 w-4" />
                                    </div>
                                    <h3 className="font-bold text-slate-900 text-balance">Human Verification</h3>
                                </div>
                                <span className="text-[10px] font-bold text-emerald-600">Pending Approval</span>
                            </div>
                            <div className="space-y-3 mb-5">
                                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                                    <div className="text-[10px] font-bold text-emerald-700 uppercase mb-1">Proposed Change</div>
                                    <div className="text-xs font-medium text-slate-700">Merge inferred link between <span className="font-bold">Claims</span> & <span className="font-bold">Sales_Master</span>?</div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    className="flex-1 border-emerald-200 text-emerald-700 hover:bg-emerald-50 h-10 rounded-xl font-bold"
                                    onClick={() => showToast({ title: "Check Rejected", description: "AI inference marked as inaccurate. Retraining...", type: "info" })}
                                >
                                    Reject
                                </Button>
                                <Button
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 h-10 rounded-xl font-bold"
                                    onClick={() => showToast({ title: "Link Verified", description: "Metadata relationship committed to 21 CFR Store.", type: "success" })}
                                >
                                    Verify Link
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

