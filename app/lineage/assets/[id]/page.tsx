"use client"

import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/toast"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
    ArrowLeft,
    Network,
    Activity,
    ShieldCheck,
    ShieldAlert,
    Clock,
    Database,
    User,
    History,
    AlertTriangle,
    CheckCircle2,
    Info,
    Bot
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import * as React from "react"
import { InvestigationPanel } from "./components/investigation-panel"

export default function NodeInspectorPage({ params }: { params: { id: string } }) {
    const { showToast } = useToast()
    const router = useRouter()
    const { id } = params
    const isMockAsset = params.id === "1"
    const asset = {
        id: params.id,
        name: params.id === "1" ? "Patient_EMR_Source" :
            params.id === "2" ? "Oncology_Gold_Standard" :
                params.id === "4" ? "Claims_Aggregator" : "Operational Data Asset",
        schema: "clinical_core",
        owner: "Dr. Sarah Chen",
        lastRun: "2 mins ago",
        trustScore: params.id === "4" ? 45 : 98,
        status: params.id === "4" ? "failed" : params.id === "2" ? "warning" : "healthy",
        downstreamCount: 14,
        upstreamCount: 2,
        incidents: [
            { id: "INC-99", title: "Schema Drift Detected", severity: "High", date: "4:12 PM", status: "Open" },
            { id: "INC-88", title: "Latency Spike", severity: "Medium", date: "Yesterday", status: "Resolved" },
        ]
    }

    const [investigateId, setInvestigateId] = React.useState<string | null>(null)

    return (
        <div className="flex flex-col gap-6 p-8 w-full max-w-7xl mx-auto pb-20 overflow-y-auto h-full">
            {/* Breadcrumbs */}
            <div className="flex items-center justify-between">
                <Link href="/lineage" className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Lineage DAG
                </Link>
                <div className="flex gap-2">
                    <Button variant="outline" className="rounded-xl font-bold text-xs h-9 px-4" onClick={() => router.push(`/marketplace/assets/${asset.id}`)}>View in Marketplace</Button>
                    <Button className="bg-indigo-600 hover:bg-indigo-700 rounded-xl font-bold text-xs h-9 px-4 shadow-lg shadow-indigo-200" onClick={() => showToast({ title: "Audit Triggered", description: `Initiating Semantic Agent for ${asset.name}`, type: "success" })}>Trigger Audit</Button>
                </div>
            </div>

            {/* Header Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Network className="h-32 w-32" />
                </div>

                <div className="flex flex-col md:flex-row justify-between items-start gap-4 relative z-10">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <Badge className={cn(
                                "rounded-md px-2 py-0.5 text-[10px] uppercase font-black tracking-widest",
                                asset.status === "failed" ? "bg-rose-500 text-white" :
                                    asset.status === "warning" ? "bg-amber-500 text-white" : "bg-emerald-500 text-white"
                            )}>
                                {asset.status}
                            </Badge>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: {asset.id}</span>
                        </div>
                        <h1 className="text-4xl font-black tracking-tight text-slate-900 mb-2">{asset.name}</h1>
                        <p className="text-slate-500 text-sm font-medium max-w-2xl leading-relaxed">
                            Operational metadata and health diagnostics for the {asset.name} node.
                            This asset is a critical dependency for {asset.downstreamCount} downstream clinical reports and ML models.
                        </p>
                    </div>

                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 flex flex-col items-center justify-center min-w-[200px]">
                        <div className={cn(
                            "text-4xl font-black mb-1",
                            asset.trustScore < 50 ? "text-rose-600" : "text-emerald-600"
                        )}>{asset.trustScore}%</div>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Trust Score</div>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full mt-4 overflow-hidden">
                            <div
                                className={cn("h-full", asset.trustScore < 50 ? "bg-rose-500" : "bg-emerald-500")}
                                style={{ width: `${asset.trustScore}%` }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Column 1: Diagnostics & Investigation */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Schema Drift Investigation Panel (Active State) */}
                    {investigateId === "INC-99" ? (
                        <InvestigationPanel
                            incidentId={investigateId}
                            onClose={() => setInvestigateId(null)}
                        />
                    ) : (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                                <Activity className="h-4 w-4 text-indigo-500" />
                                Operational Health
                            </h3>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Freshness</span>
                                    <span className="text-sm font-black text-slate-900">2 min delay</span>
                                </div>
                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Volume</span>
                                    <span className="text-sm font-black text-slate-900">+12.4% vs avg</span>
                                </div>
                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Latency</span>
                                    <span className="text-sm font-black text-slate-900">45ms avg</span>
                                </div>
                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Accuracy</span>
                                    <span className="text-sm font-black text-emerald-600">99.8%</span>
                                </div>
                            </div>

                            <div className="mt-8">
                                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-4">Flow Trends (Last 24h)</h4>
                                <div className="h-32 bg-slate-50 rounded-xl border border-slate-100 flex items-end justify-between p-4 gap-1">
                                    {[...Array(24)].map((_, i) => (
                                        <div
                                            key={i}
                                            className={cn(
                                                "w-full rounded-t-sm transition-all hover:bg-indigo-400",
                                                i === 18 && asset.status === "failed" ? "bg-rose-400 h-[80%]" :
                                                    i === 18 && asset.status === "warning" ? "bg-amber-400 h-[60%]" :
                                                        "bg-indigo-200"
                                            )}
                                            style={{ height: `${Math.random() * 60 + 20}%` }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Incidents Section */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-rose-500" />
                            Recent Incidents
                        </h3>
                        <div className="space-y-3">
                            {asset.incidents.map((inc) => (
                                <div
                                    key={inc.id}
                                    className={cn(
                                        "p-4 rounded-xl border transition-all flex items-center justify-between group",
                                        investigateId === inc.id
                                            ? "border-indigo-500 bg-indigo-50/30 ring-2 ring-indigo-500/20"
                                            : "border-slate-100 bg-slate-50/50 hover:border-indigo-200"
                                    )}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={cn(
                                            "h-10 w-10 rounded-lg flex items-center justify-center text-xs font-black",
                                            inc.severity === "High" ? "bg-rose-100 text-rose-600" : "bg-blue-100 text-blue-600"
                                        )}>
                                            {inc.severity[0]}
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-slate-900">{inc.title}</div>
                                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                                {inc.id} • {inc.date} • {inc.status}
                                            </div>
                                        </div>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        onClick={() => setInvestigateId(inc.id)}
                                        className={cn(
                                            "transition-all font-bold text-xs text-indigo-600",
                                            investigateId === inc.id ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                        )}
                                    >
                                        {investigateId === inc.id ? "Actively Investigating" : "Investigate →"}
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Column 2: Metadata & Ownership */}
                <div className="space-y-6">
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                            <Info className="h-4 w-4 text-slate-400" />
                            Node Metadata
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-slate-400 uppercase">Schema</span>
                                <Badge variant="outline" className="font-mono text-[10px]">{asset.schema}</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-slate-400 uppercase">Upstream</span>
                                <span className="text-xs font-bold text-slate-900">{asset.upstreamCount} Sources</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-slate-400 uppercase">Downstream</span>
                                <span className="text-xs font-bold text-slate-900 font-mono">{asset.downstreamCount} Assets</span>
                            </div>
                            <Separator />
                            <div>
                                <span className="text-[11px] font-bold text-slate-400 uppercase block mb-3">Ownership</span>
                                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-black">SC</div>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-slate-900">{asset.owner}</span>
                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Clinical Lead</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-indigo-900 rounded-2xl p-6 shadow-xl shadow-indigo-900/20 text-white relative overflow-hidden">
                        <div className="absolute -bottom-4 -right-4 opacity-10">
                            <Bot className="h-24 w-24" />
                        </div>
                        <div className="relative z-10">
                            <h3 className="text-sm font-black uppercase tracking-widest mb-2">Helix Agent Insight</h3>
                            <p className="text-xs text-indigo-100 leading-relaxed font-medium mb-4">
                                I have detected a recurring schema drift pattern from the upstream EMR feed.
                                Recommended action: **Update transformation parser v2.1**.
                            </p>
                            <Button className="w-full bg-white text-indigo-900 hover:bg-slate-100 font-bold rounded-xl text-xs h-10" onClick={() => showToast({ title: "Ancestry Scan Initiated", description: "Crawling depth level 3 upstream dependencies...", type: "info" })}>
                                Run Full Ancestry Check
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

