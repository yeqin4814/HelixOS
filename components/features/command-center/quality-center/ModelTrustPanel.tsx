"use client"

import React, { useEffect, useState } from "react"
import { ShieldCheck, ShieldAlert, Sparkles, History, Activity, MessageSquare, ChevronRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/atomic/card"
import { Progress } from "@/components/atomic/progress"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { Skeleton } from "@/components/atomic/skeleton"
import { Separator } from "@/components/atomic/separator"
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
            <Card className="lg:col-span-2 border-border bg-card/50 backdrop-blur-xl overflow-hidden shadow-sm flex flex-col rounded-2xl">
                <CardHeader className="border-b border-border bg-muted/30">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-sm font-bold flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                Model Trust Intelligence
                            </CardTitle>
                            <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">AI-Synthesized Governance Dashboard</CardDescription>
                        </div>
                        <Badge variant="outline" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 text-[9px] font-black uppercase">
                            Active Sync
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent className="p-6 space-y-6 flex-1 flex flex-col justify-between">
                    <div className="space-y-6">
                        <div className="flex gap-4">
                            <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0 border border-blue-500/20">
                                <MessageSquare className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-sm text-foreground leading-relaxed font-medium italic">
                                    &ldquo;{MOCK_TRUST_REPORT.summary}&rdquo;
                                </p>
                            </div>
                        </div>

                        <Separator className="bg-border" />

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Compliance Gaps</h4>
                                <div className="space-y-2">
                                    {MOCK_TRUST_REPORT.topComplianceGaps.map((gap, i) => (
                                        <div key={i} className="flex flex-col gap-1 p-3 rounded-xl bg-background dark:bg-muted/20 border border-border hover:border-primary/30 hover:shadow-sm transition-all">
                                            <div className="flex items-center justify-between">
                                                <Badge className="bg-destructive text-destructive-foreground border-transparent text-[8px] h-fit font-black uppercase">
                                                    {gap.area}
                                                </Badge>
                                                <span className="text-[9px] font-bold text-muted-foreground uppercase">Alert</span>
                                            </div>
                                            <p className="text-[11px] text-foreground leading-tight font-medium mt-1">{gap.gap}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-3 flex flex-col">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Executive Recommendation</h4>
                                <div className="p-4 rounded-xl bg-success/10 border border-success/20 flex-1 relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-2 opacity-10">
                                        <ShieldCheck className="h-12 w-12 text-success" />
                                    </div>
                                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium italic leading-relaxed relative z-10">
                                        {MOCK_TRUST_REPORT.agentRecommendation}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <Button className="w-full h-11 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest gap-2 shadow-lg hover:translate-y-[-2px] transition-all mt-4 rounded-xl">
                        Mitigate Gaps
                        <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                </CardContent>
            </Card>

            {/* Governance Feed */}
            <Card className="border-border bg-card/50 backdrop-blur-xl overflow-hidden shadow-sm flex flex-col rounded-2xl">
                <CardHeader className="p-4 border-b border-border bg-muted/30">
                    <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground/60">
                        <History className="h-3.5 w-3.5" />
                        Trust Audit Trail
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0 flex-1 overflow-y-auto no-scrollbar">
                    <div className="divide-y divide-border/50">
                        {[
                            { model: "Clinical Trial Recruit", action: "Compliance Audit", status: "PASSED", time: "1h ago" },
                            { model: "Commercial Sales Forecast", action: "Bias Scan", status: "FAILED", time: "3h ago" },
                            { model: "Compound Discovery AI", action: "Registry Sync", status: "SUCCESS", time: "5h ago" },
                            { model: "Patient Outcome Scorer", action: "Ethics Check", status: "ACTIVE", time: "1d ago" },
                        ].map((item, i) => (
                            <div key={i} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors group cursor-default">
                                <div className="space-y-0.5">
                                    <p className="text-[11px] font-bold text-foreground group-hover:text-primary transition-colors uppercase tracking-tight">{item.model}</p>
                                    <div className="flex items-center gap-1.5">
                                        <Activity className="h-2.5 w-2.5 text-muted-foreground/40" />
                                        <p className="text-[9px] text-muted-foreground/60 font-bold uppercase tracking-widest">{item.action}</p>
                                    </div>
                                </div>
                                <div className="text-right space-y-0.5">
                                    <Badge className={cn("text-[8px] h-4 px-1.5 font-bold uppercase",
                                        item.status === "FAILED" ? "bg-destructive/10 text-destructive border-transparent" :
                                            item.status === "PASSED" ? "bg-success/10 text-emerald-600 dark:text-emerald-400 border-transparent" :
                                                "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-transparent"
                                    )}>
                                        {item.status}
                                    </Badge>
                                    <p className="text-[9px] text-muted-foreground/40 font-mono mt-0.5">{item.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
