"use client"

import React from "react"
import { ShieldCheck, ShieldAlert, Activity, FileText, CheckCircle2, AlertCircle, Info } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/atomic/card"
import { Progress } from "@/components/atomic/progress"
import { Badge } from "@/components/atomic/badge"
import { Separator } from "@/components/atomic/separator"
import { cn } from "@/lib/utils"

const STANDARDS_METRICS = [
    { label: "CDISC SDTM Compliance", value: 92, status: "Healthy", count: "142 Variables" },
    { label: "OMOP Concept Mapping", value: 85, status: "Warning", count: "89% Coverage" },
    { label: "FDA Guardrails Active", value: 100, status: "Active", count: "24 Policies" },
];

const RECENT_STANDARDS_ACTIVITY = [
    { action: "CDISC Validation", target: "Subject demographics", status: "PASS", time: "12m ago" },
    { action: "Concept Mapping", target: "SAE Severity", status: "VERIFIED", time: "1h ago" },
    { action: "Guardrail Check", target: "Trial Export #42", status: "BLOCKED", time: "3h ago" },
];

export function StandardsHealthSidebar() {
    return (
        <div className="w-[320px] flex flex-col gap-6 shrink-0 h-full overflow-y-auto no-scrollbar pb-8 px-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Standards Health</h3>

            <div className="space-y-4">
                {STANDARDS_METRICS.map((metric, i) => (
                    <Card key={i} className="border-border bg-card/50 shadow-sm rounded-lg">
                        <CardHeader className="p-4 pb-2">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-muted-foreground uppercase">{metric.label}</span>
                                <Badge variant="outline" className={cn(
                                    "text-[8px] h-4 px-1.5 font-bold uppercase",
                                    metric.status === "Healthy" ? "bg-success/10 text-emerald-600 dark:text-emerald-400 border-success/20" :
                                        metric.status === "Warning" ? "bg-warning/10 text-amber-600 dark:text-amber-400 border-warning/20" :
                                            "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                                )}>
                                    {metric.status}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xl font-black text-foreground">{metric.value}%</span>
                                <span className="text-[10px] text-muted-foreground/60 font-medium">{metric.count}</span>
                            </div>
                            <Progress value={metric.value} className="h-1 bg-muted" />
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Separator className="bg-border" />

            <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 flex items-center gap-2">
                    <Activity className="h-3 w-3" />
                    Standards Activity
                </h4>
                <div className="space-y-2">
                    {RECENT_STANDARDS_ACTIVITY.map((item, i) => (
                        <div key={i} className="flex flex-col gap-1 p-3 rounded-lg bg-card border border-border hover:border-primary/20 transition-all group shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-black text-foreground uppercase tracking-tight group-hover:text-primary transition-colors">
                                    {item.action}
                                </span>
                                <Badge className={cn(
                                    "text-[8px] h-3.5 px-1 font-bold",
                                    item.status === "PASS" ? "bg-success text-white" :
                                        item.status === "VERIFIED" ? "bg-blue-500 text-white" :
                                            "bg-destructive text-white"
                                )}>
                                    {item.status}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] text-muted-foreground/80 truncate flex-1">{item.target}</span>
                                <span className="text-[9px] text-muted-foreground/40 font-mono">{item.time}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-auto p-4 rounded-lg bg-slate-900 dark:bg-slate-950 border border-slate-800 text-white space-y-3 shadow-inner">
                <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <span className="text-[11px] font-bold uppercase tracking-wider">EASL Integrity Active</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed italic">
                    Agentic standards enforcement is enabled for all retrieval and modeling actions. FDA 21 CFR Part 11 auditing is synchronized.
                </p>
            </div>
        </div>
    )
}
