"use client"

import React from "react"
import { ComplianceAuditResult } from "@/lib/domain/ports/model-auditor-port"
import { ShieldCheck, ShieldAlert, ShieldQuestion, AlertTriangle, CheckCircle2, ListChecks, History } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

interface ComplianceReportProps {
    report: ComplianceAuditResult
    modelName: string
}

export function ComplianceReport({ report, modelName }: ComplianceReportProps) {
    const getStatusIcon = () => {
        switch (report.status) {
            case "Compliant": return <ShieldCheck className="h-6 w-6 text-emerald-500" />
            case "Review Needed": return <ShieldQuestion className="h-6 w-6 text-amber-500" />
            case "Non-Compliant": return <ShieldAlert className="h-6 w-6 text-destructive" />
        }
    }

    const getScoreColor = (score: number) => {
        if (score >= 90) return "text-emerald-500"
        if (score >= 70) return "text-amber-500"
        return "text-destructive"
    }

    return (
        <div className="space-y-6 py-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header / Score */}
            <div className="flex items-start justify-between">
                <div className="flex gap-4">
                    <div className="bg-muted p-3 rounded-xl border border-border mt-1">
                        {getStatusIcon()}
                    </div>
                    <div>
                        <h2 className="text-xl font-heading font-bold">{modelName}</h2>
                        <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
                            <History className="h-3 w-3" />
                            Audited on {new Date(report.timestamp).toLocaleString()}
                        </p>
                        <Badge className={cn("mt-2",
                            report.status === "Compliant" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" :
                                report.status === "Review Needed" ? "bg-amber-500/10 text-amber-600 border-amber-500/20" :
                                    "bg-destructive/10 text-destructive border-destructive/20"
                        )}>
                            {report.status}
                        </Badge>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Audit Score</p>
                    <p className={cn("text-4xl font-heading font-black", getScoreColor(report.score))}>
                        {report.score}<span className="text-sm ml-0.5">%</span>
                    </p>
                </div>
            </div>

            <Progress value={report.score} className="h-2" />

            {/* Agent Reasoning */}
            <div className="bg-primary/[0.03] border border-primary/10 rounded-xl p-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2 mb-2">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Agent Reasoning (Model Auditor)
                </h3>
                <p className="text-sm text-foreground leading-relaxed italic">
                    &ldquo;{report.reasoning}&rdquo;
                </p>
            </div>

            {/* Violations / Gaps */}
            {report.violations.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Identified Discrepancies
                    </h3>
                    <div className="grid gap-2">
                        {report.violations.map((v, i) => (
                            <div key={i} className="flex gap-3 p-3 rounded-lg border border-border bg-card">
                                <Badge variant="outline" className={cn("h-fit shrink-0",
                                    v.severity === "Critical" ? "border-destructive/30 text-destructive bg-destructive/5" :
                                        "border-amber-300 text-amber-600 bg-amber-50 text-[10px]"
                                )}>
                                    {v.severity}
                                </Badge>
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-foreground">{v.policyId}</p>
                                    <p className="text-sm text-muted-foreground">{v.message}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <Separator />

            {/* Recommendations */}
            <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <ListChecks className="h-3.5 w-3.5" />
                    Recommended Actions
                </h3>
                <ul className="space-y-2">
                    {report.recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 border border-border/50">
                            <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-bold shrink-0 mt-0.5">
                                {i + 1}
                            </div>
                            <span className="text-sm text-foreground/80">{rec}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}
