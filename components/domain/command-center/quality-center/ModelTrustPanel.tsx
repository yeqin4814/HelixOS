"use client"

import React, { useEffect, useState } from "react"
import { ShieldCheck, ShieldAlert, Sparkles, History, Activity, MessageSquare, ChevronRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

// Mock Data (In production, this would be in lib/quality-data.ts)
const MOCK_TRUST_REPORT = {
    aggregateScore: 94.6,
    compliantCount: 18,
    activeRisks: 3,
    nonCompliantCount: 2,
    summary: "Model governance is currently optimal. 85% of production models meet the latest Ethics v1.4 policy. Minor bias drift detected in Sales Forecasting (US region).",
    agentRecommendation: "Execute bias mitigation on Model ID #FS-202. Schedule clinical audit for Model #TR-301 by EOD.",
    topComplianceGaps: [
        { area: "Bias & Fairness", gap: "Demographic parity violation in HR-Model-A" },
        { area: "Data Traceability", gap: "Missing lineage for Oncology-Outcome-Predictor" }
    ]
}

export function ModelTrustPanel() {
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 800)
        return () => clearTimeout(timer)
    }, [])

    if (loading) {
        return (
            <div className="grid gap-6 md:grid-cols-2">
                <Skeleton className="h-[400px] rounded-2xl" />
                <Skeleton className="h-[400px] rounded-2xl" />
            </div>
        )
    }

    return (
        <div className="grid gap-8 lg:grid-cols-3">
            {/* Agent Intelligence Panel */}
            <Card className="lg:col-span-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 backdrop-blur-xl overflow-hidden shadow-sm flex flex-col rounded-2xl">
                <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-sm font-bold flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                Model Trust Intelligence
                            </CardTitle>
                            <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">AI-Synthesized Governance Dashboard</CardDescription>
                        </div>
                        <Badge variant="outline" className="bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border-blue-200 text-[9px] font-black uppercase">
                            Active Sync
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent className="p-6 space-y-6 flex-1 flex flex-col justify-between">
                    <div className="space-y-6">
                        <div className="flex gap-4">
                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0 border border-blue-200">
                                <MessageSquare className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium italic">
                                    &ldquo;{MOCK_TRUST_REPORT.summary}&rdquo;
                                </p>
                            </div>
                        </div>

                        <Separator className="bg-slate-100 dark:bg-slate-800" />

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Compliance Gaps</h4>
                                <div className="space-y-2">
                                    {MOCK_TRUST_REPORT.topComplianceGaps.map((gap, i) => (
                                        <div key={i} className="flex flex-col gap-1 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-blue-200 hover:shadow-sm transition-all">
                                            <div className="flex items-center justify-between">
                                                <Badge className="bg-destructive/10 text-destructive border-transparent text-[8px] h-fit font-black uppercase">
                                                    {gap.area}
                                                </Badge>
                                                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Alert</span>
                                            </div>
                                            <p className="text-[11px] text-slate-600 dark:text-slate-400 dark:text-slate-500 leading-tight font-medium mt-1">{gap.gap}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-3 flex flex-col">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Executive Recommendation</h4>
                                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/50 flex-1 relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-2 opacity-10">
                                        <ShieldCheck className="h-12 w-12 text-emerald-500" />
                                    </div>
                                    <p className="text-[11px] text-emerald-800 font-medium italic leading-relaxed relative z-10">
                                        {MOCK_TRUST_REPORT.agentRecommendation}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <Button className="w-full h-11 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest gap-2 shadow-lg shadow-slate-200 dark:shadow-slate-900 hover:translate-y-[-2px] transition-all mt-4 rounded-xl">
                        Mitigate Gaps
                        <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                </CardContent>
            </Card>

            {/* Governance Feed */}
            <Card className="border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 backdrop-blur-xl overflow-hidden shadow-sm flex flex-col rounded-2xl">
                <CardHeader className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                    <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-slate-400 dark:text-slate-500">
                        <History className="h-3.5 w-3.5" />
                        Trust Audit Trail
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0 flex-1 overflow-y-auto no-scrollbar">
                    <div className="divide-y divide-slate-100">
                        {[
                            { model: "Clinical Trial Recruit", action: "Compliance Audit", status: "PASSED", time: "1h ago" },
                            { model: "Commercial Sales Forecast", action: "Bias Scan", status: "FAILED", time: "3h ago" },
                            { model: "Compound Discovery AI", action: "Registry Sync", status: "SUCCESS", time: "5h ago" },
                            { model: "Patient Outcome Scorer", action: "Ethics Check", status: "ACTIVE", time: "1d ago" },
                        ].map((item, i) => (
                            <div key={i} className="p-4 flex items-center justify-between hover:bg-white dark:bg-slate-900 transition-colors group cursor-default">
                                <div className="space-y-0.5">
                                    <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:text-blue-400 transition-colors uppercase tracking-tight">{item.model}</p>
                                    <div className="flex items-center gap-1.5">
                                        <Activity className="h-2.5 w-2.5 text-slate-300" />
                                        <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">{item.action}</p>
                                    </div>
                                </div>
                                <div className="text-right space-y-0.5">
                                    <Badge className={cn("text-[8px] h-4 px-1.5 font-bold uppercase",
                                        item.status === "FAILED" ? "bg-destructive/10 text-destructive border-transparent" :
                                            item.status === "PASSED" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-transparent" :
                                                "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-transparent"
                                    )}>
                                        {item.status}
                                    </Badge>
                                    <p className="text-[9px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">{item.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
