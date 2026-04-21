"use client"

import React, { useEffect, useState } from "react"
import { TrustReportResult } from "@/lib/domain/ports/model-auditor-port"
import { generateTrustReportAction } from "@/lib/actions/model-actions"
import {
    ShieldCheck,
    ShieldAlert,
    TrendingUp,
    AlertCircle,
    MessageSquare,
    Sparkles,
    ChevronRight,
    Search,
    LayoutDashboard,
    History,
    Activity
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/atomic/card"
import { Progress } from "@/components/atomic/progress"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { Skeleton } from "@/components/atomic/skeleton"
import { Separator } from "@/components/atomic/separator"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import { cn } from "@/lib/utils"

interface TrustedAIDashboardProps {
    models: any[]
}

export function TrustedAIDashboard({ models }: TrustedAIDashboardProps) {
    const { feedback, setLoading: setFeedbackLoading, setSuccess: setFeedbackSuccess, setError: setFeedbackError } = useFeedback()

    const [report, setReport] = useState<TrustReportResult | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchReport() {
            setLoading(true)
            try {
                const data = await generateTrustReportAction(models)
                setReport(data)
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        fetchReport()
    }, [models])

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {[...Array(4)].map((_, i) => (
                        <Skeleton key={i} className="h-32 w-full rounded-xl" />
                    ))}
                </div>
                <div className="grid gap-6 lg:grid-cols-3">
                    <Skeleton className="lg:col-span-2 h-[400px] w-full rounded-xl" />
                    <Skeleton className="h-[400px] w-full rounded-xl" />
                </div>
            </div>
        )
    }

    if (!report) return null

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <InlineStatus feedback={feedback} />
            {/* Executive Summary Cards */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="bg-primary/5 border-primary/10 shadow-sm transition-all hover:bg-primary/10 group">
                    <CardHeader className="p-4 pb-2">
                        <CardTitle className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center justify-between">
                            Model Trust Score
                            <ShieldCheck className="h-3.5 w-3.5 text-success transition-transform group-hover:scale-110" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-3xl font-black text-foreground">{report.aggregateScore}%</div>
                        <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                            <TrendingUp className="h-3 w-3 text-success" />
                            +2.4% from last audit
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border shadow-sm">
                    <CardHeader className="p-4 pb-2">
                        <CardTitle className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center justify-between">
                            Compliance Coverage
                            <LayoutDashboard className="h-3.5 w-3.5 text-primary" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-3xl font-black text-foreground">{report.compliantCount} / {models.length}</div>
                        <Progress value={(report.compliantCount / models.length) * 100} className="h-1.5 mt-2 bg-primary/10" />
                    </CardContent>
                </Card>

                <Card className="bg-card border-border shadow-sm">
                    <CardHeader className="p-4 pb-2">
                        <CardTitle className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center justify-between">
                            High Risk Escalations
                            <ShieldAlert className="h-3.5 w-3.5 text-warning" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-3xl font-black text-amber-600">{report.activeRisks}</div>
                        <p className="text-[10px] text-muted-foreground mt-1">Requires C-Level review</p>
                    </CardContent>
                </Card>

                <Card className="bg-destructive/5 border-destructive/10 shadow-sm">
                    <CardHeader className="p-4 pb-2">
                        <CardTitle className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center justify-between">
                            Critical Security Gaps
                            <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-3xl font-black text-destructive">{report.nonCompliantCount}</div>
                        <p className="text-[10px] text-muted-foreground mt-1 text-destructive/80 font-medium tracking-tight">Active Policy Violations</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Agent Intelligence Panel */}
                <Card className="lg:col-span-2 border-primary/20 bg-primary/[0.02] overflow-hidden flex flex-col">
                    <CardHeader className="border-b border-primary/10 bg-primary/[0.03]">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-sm font-bold flex items-center gap-2">
                                    <Sparkles className="h-4 w-4 text-primary" />
                                    Trust Broker Intelligence
                                </CardTitle>
                                <CardDescription className="text-[10px]">AI-synthesized governance summary and executive recommendations.</CardDescription>
                            </div>
                            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[10px] font-mono animate-pulse">
                                BROKER v2.1
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6 flex-1 flex flex-col justify-between">
                        <div className="space-y-6">
                            <div className="flex gap-4">
                                <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
                                    <MessageSquare className="h-5 w-5 text-primary" />
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm text-foreground leading-relaxed font-medium italic">
                                        &ldquo;{report.summary}&rdquo;
                                    </p>
                                </div>
                            </div>

                            <Separator className="bg-primary/10" />

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Compliance Analysis</h4>
                                    <div className="space-y-2">
                                        {report.topComplianceGaps.map((gap, i) => (
                                            <div key={i} className="flex flex-col gap-1 p-3 rounded-lg bg-background border border-border/50 hover:border-primary/30 transition-colors">
                                                <div className="flex items-center justify-between">
                                                    <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-[8px] h-fit">
                                                        {gap.area}
                                                    </Badge>
                                                    <span className="text-[10px] text-muted-foreground">CRITICAL</span>
                                                </div>
                                                <p className="text-[11px] text-foreground/80 leading-tight font-medium">{gap.gap}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-3 flex flex-col">
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Audit Recommendation</h4>
                                    <div className="p-4 rounded-lg bg-success/5 border border-success/10 flex-1 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                            <ShieldCheck className="h-12 w-12 text-success" />
                                        </div>
                                        <p className="text-[11px] text-emerald-800 font-medium italic leading-relaxed relative z-10">
                                            {report.agentRecommendation}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <Button className="w-full h-10 bg-primary text-xs font-bold uppercase tracking-widest gap-2 shadow-lg shadow-primary/20 hover:translate-y-[-2px] hover:shadow-primary/30 active:scale-[0.98] transition-all" onClick={() => setFeedbackSuccess("Triggering global agent swarm to resolve high-risk issues...")}>
                            Initiate Global Remediation
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                    </CardContent>
                </Card>

                {/* Governance Feed */}
                <Card className="border-border bg-card overflow-hidden flex flex-col shadow-sm">
                    <CardHeader className="p-4 border-b border-border bg-muted/30">
                        <CardTitle className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                            <History className="h-3.5 w-3.5" />
                            Policy Audit Trail
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-y-auto">
                        <div className="divide-y divide-border">
                            {[
                                { model: "Clinical Recruit Predictor", action: "Compliance Audit", status: "PASSED", time: "1h ago" },
                                { model: "Commercial Sales Forecasting", action: "Bias Scan", status: "FAILED", time: "3h ago" },
                                { model: "Compound Discovery AI", action: "Registry Sync", status: "SUCCESS", time: "5h ago" },
                                { model: "Helix OS Policy Engine", action: "Policy v1.2 Push", status: "ACTIVE", time: "1d ago" },
                                { model: "R&D Molecule Scorer", action: "Ethics Verification", status: "PENDING", time: "2d ago" },
                            ].map((item, i) => (
                                <div key={i} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors group cursor-default">
                                    <div className="space-y-0.5">
                                        <p className="text-[11px] font-bold group-hover:text-primary transition-colors">{item.model}</p>
                                        <div className="flex items-center gap-1.5">
                                            <Activity className="h-2.5 w-2.5 text-muted-foreground/50" />
                                            <p className="text-[10px] text-muted-foreground uppercase">{item.action}</p>
                                        </div>
                                    </div>
                                    <div className="text-right space-y-0.5">
                                        <Badge className={cn("text-[9px] h-4 px-1.5 font-bold",
                                            item.status === "FAILED" ? "bg-destructive/10 text-destructive border-transparent" :
                                                item.status === "PENDING" ? "bg-warning/10 text-amber-600 border-transparent" :
                                                    "bg-success/10 text-emerald-600 border-transparent"
                                        )}>
                                            {item.status}
                                        </Badge>
                                        <p className="text-[9px] text-muted-foreground font-mono">{item.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                    <div className="p-2 border-t bg-muted/20">
                        <Button variant="ghost" className="w-full text-[10px] font-bold uppercase text-muted-foreground hover:text-primary transition-colors h-8" onClick={() => setFeedbackLoading("Loading comprehensive compliance trail...")}>
                            View Deep Audit Log
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    )
}
