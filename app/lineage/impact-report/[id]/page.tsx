"use client"

import {
    Zap,
    ArrowLeft,
    Download,
    Share2,
    AlertTriangle,
    FileText,
    Database,
    Network,
    ArrowRight,
    Search,
    ShieldAlert,
    CheckCircle2
} from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import * as React from "react"

export default function LineageImpactReportPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = React.use(params)
    const reportData = {
        targetAsset: "Oncology_Gold_Standard",
        proposedChange: "Migration to clinical_schema v3.2.0 (Drop column 'patient_id_obs')",
        blastRadius: 14,
        criticalImpacts: 3,
        downstreamApps: 5,
        affectedMarkets: ["US", "EU", "APAC"],
        riskLevel: "High"
    }

    const impactItems = [
        { id: "IMP-1", asset: "Claims_Aggregator", type: "Transformation", impact: "Breaking: Reference column missing", risk: "Critical" },
        { id: "IMP-2", asset: "Clinics_Master_Index", type: "Primary Key", impact: "Potential join failure", risk: "High" },
        { id: "IMP-3", asset: "Sales_Discovery_Dashboard", type: "BI Dashboard", impact: "Visual breakage (3 charts)", risk: "Medium" },
        { id: "IMP-4", asset: "Patient_Retention_Model", type: "ML Feature", impact: "Model drift: missing feature input", risk: "Critical" },
    ]

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] p-8 overflow-y-auto w-full max-w-7xl mx-auto pb-20">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-6">
                    <Link href="/lineage" className="p-3 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">
                        <ArrowLeft className="h-5 w-5 text-slate-600" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-slate-900 flex items-center gap-3">
                            Predictive Impact Report
                            <Badge className="bg-amber-500 text-[10px] font-black uppercase tracking-widest px-2 py-0.5">Simulation Active</Badge>
                        </h1>
                        <p className="text-slate-500 font-medium">Blast radius analysis for proposed changes to node ID: {id}.</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="rounded-xl font-bold h-11 px-6 gap-2 border-slate-200">
                        <Share2 className="h-4 w-4" />
                        Share Report
                    </Button>
                    <Button className="bg-indigo-600 hover:bg-indigo-700 rounded-xl font-bold h-11 px-6 shadow-lg shadow-indigo-200">
                        <Download className="h-4 w-4 mr-2" />
                        Download PDF
                    </Button>
                </div>
            </div>

            {/* Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Target Asset</div>
                    <div className="text-sm font-bold text-slate-900 truncate">{reportData.targetAsset}</div>
                    <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-indigo-600 uppercase">
                        <Database className="h-3 w-3" />
                        Schema v3.1.0
                    </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Blast Radius</div>
                    <div className="text-2xl font-black text-slate-900">{reportData.blastRadius}</div>
                    <div className="mt-1 text-[10px] font-bold text-slate-400 uppercase">Downstream Nodes</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Critical Failures</div>
                    <div className="text-2xl font-black text-rose-600">{reportData.criticalImpacts}</div>
                    <div className="mt-1 text-[10px] font-bold text-rose-500 uppercase tracking-tighter">Immediate Intervention Req.</div>
                </div>
                <div className={cn(
                    "rounded-2xl p-6 shadow-xl flex flex-col justify-between",
                    reportData.riskLevel === "High" ? "bg-rose-600 text-white" : "bg-emerald-600 text-white"
                )}>
                    <div>
                        <div className="text-[10px] font-black text-white/60 uppercase tracking-widest">Aggregate Risk</div>
                        <div className="text-2xl font-black">{reportData.riskLevel} Risk</div>
                    </div>
                    <div className="text-[10px] font-bold text-white/80 uppercase">Validation Required</div>
                </div>
            </div>

            {/* Change Detail Card */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 mb-8 flex items-start justify-between">
                <div>
                    <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-3">Proposed Modification Specification</h3>
                    <p className="text-sm font-bold text-indigo-950 max-w-2xl leading-relaxed">
                        {reportData.proposedChange}
                    </p>
                </div>
                <Badge variant="outline" className="bg-white border-indigo-200 text-indigo-600 font-black px-4 py-1">Simulation #1102</Badge>
            </div>

            {/* Detailed Findings */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Downstream Breaches</h3>
                            <Button variant="ghost" size="sm" className="h-8 rounded-lg font-bold text-[10px] gap-1.5 uppercase">
                                <Search className="h-3 w-3" /> Search Nodes
                            </Button>
                        </div>
                        <div className="divide-y divide-slate-100">
                            {impactItems.map((item) => (
                                <div key={item.id} className="p-6 flex items-start justify-between group hover:bg-slate-50/50 transition-colors">
                                    <div className="flex items-start gap-4">
                                        <div className={cn(
                                            "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
                                            item.risk === "Critical" ? "bg-rose-100 text-rose-600" :
                                                item.risk === "High" ? "bg-amber-100 text-amber-600" : "bg-slate-100 text-slate-600"
                                        )}>
                                            {item.risk === "Critical" ? <ShieldAlert className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-sm font-black text-slate-900">{item.asset}</span>
                                                <Badge variant="outline" className="text-[9px] h-4 px-1.5 uppercase font-bold text-slate-400">{item.type}</Badge>
                                            </div>
                                            <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.impact}</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <Badge className={cn(
                                            "rounded-md px-2 py-0.5 text-[10px] font-black uppercase tracking-tighter",
                                            item.risk === "Critical" ? "bg-rose-100 text-rose-700" :
                                                item.risk === "High" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-700"
                                        )}>
                                            {item.risk}
                                        </Badge>
                                        <Button variant="link" className="p-0 h-auto text-[10px] font-bold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                            Assess Fix →
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Execution Path</h3>
                        <div className="space-y-4">
                            <div className="flex flex-col gap-4 relative">
                                <div className="absolute left-[15px] top-4 bottom-4 w-px bg-slate-200 border-dashed border-l" />
                                <div className="flex items-center gap-4 relative z-10">
                                    <div className="h-8 w-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-bold">1</div>
                                    <span className="text-xs font-bold text-slate-900">Patient_EMR_Source</span>
                                </div>
                                <div className="flex items-center gap-4 relative z-10">
                                    <div className="h-8 w-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold shadow-lg shadow-indigo-200 ring-4 ring-indigo-50">2</div>
                                    <span className="text-xs font-black text-indigo-600">Oncology_Gold (TARGET)</span>
                                </div>
                                <div className="flex items-center gap-4 relative z-10">
                                    <div className="h-8 w-8 rounded-full bg-rose-500 text-white flex items-center justify-center text-[10px] font-bold ring-4 ring-rose-50">3</div>
                                    <span className="text-xs font-bold text-rose-500">Claims_Aggregator (BROKEN)</span>
                                </div>
                                <div className="flex items-center gap-4 relative z-10 opacity-50">
                                    <div className="h-8 w-8 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center text-[10px] font-bold">4</div>
                                    <span className="text-xs font-bold text-slate-400">Sales_Master_Ref</span>
                                </div>
                            </div>
                        </div>
                        <Button variant="outline" className="w-full mt-8 rounded-xl font-bold text-xs h-10 border-slate-200">
                            Visualize Full Propagation
                        </Button>
                    </div>

                    <div className="bg-slate-900 rounded-2xl p-6 shadow-xl text-white">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Mitigation Advice</h3>
                        <div className="space-y-4">
                            <div className="flex gap-3">
                                <div className="p-1 bg-emerald-500 rounded h-fit mt-0.5"><CheckCircle2 className="h-3 w-3 text-white" /></div>
                                <p className="text-xs font-medium text-slate-300">Auto-Refactor 3 clinical transformation scripts before execution.</p>
                            </div>
                            <div className="flex gap-3">
                                <div className="p-1 bg-amber-500 rounded h-fit mt-0.5"><AlertTriangle className="h-3 w-3 text-white" /></div>
                                <p className="text-xs font-medium text-slate-300">Manual review required for Patient_Retention_Model features.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
