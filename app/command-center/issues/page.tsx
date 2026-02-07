"use client"

import React from "react"
import { KPICard } from "@/components/domain/kpi-card"
import { AlertCircle, AlertTriangle, MessageSquare, CornerUpRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

const MOCK_ISSUES = [
    { id: "INC-901", title: "PHI Leak in Commercial Dataset", sev: "Sev1", status: "Active", time: "12m ago", domain: "Commercial", impact: "High" },
    { id: "INC-242", title: "Null Patient ID in Clinical Feed", sev: "Sev2", status: "Investigating", time: "45m ago", domain: "Clinical", impact: "Medium" },
    { id: "INC-118", title: "Schema Mismatch: R&D Lab 4", sev: "Sev3", status: "Open", time: "2h ago", domain: "R&D", impact: "Low" },
]

export default function IssuesPage() {
    return (
        <div className="flex flex-col gap-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <KPICard
                    title="Sev1 Incidents"
                    value="1"
                    trend="-1"
                    trendUp={true}
                    icon={AlertCircle}
                    className="border-destructive/20 bg-destructive/5 text-destructive"
                />
                <KPICard
                    title="Open Issues"
                    value="24"
                    trend="+3"
                    trendUp={false}
                    icon={AlertTriangle}
                />
                <KPICard
                    title="Avg TTR"
                    value="1.4h"
                    trend="-0.5h"
                    trendUp={true}
                    icon={CornerUpRight}
                />
                <KPICard
                    title="Remediation Rate"
                    value="98%"
                    trend="+2%"
                    trendUp={true}
                    icon={MessageSquare}
                />
            </div>

            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold">Rapid Issue Triage</h2>
                        <p className="text-sm text-muted-foreground">Centralized log for data incidents and automated remediation paths.</p>
                    </div>
                </div>

                <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 border-b">
                            <tr>
                                <th className="text-left p-4 font-medium">Incident</th>
                                <th className="text-left p-4 font-medium">Severity</th>
                                <th className="text-left p-4 font-medium">Domain</th>
                                <th className="text-left p-4 font-medium">Status</th>
                                <th className="text-left p-4 font-medium">Root Cause</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {MOCK_ISSUES.map((issue) => (
                                <tr key={issue.id} className="hover:bg-muted/30 transition-colors group">
                                    <td className="p-4">
                                        <div className="flex flex-col">
                                            <span className="font-medium group-hover:text-primary transition-colors">{issue.title}</span>
                                            <span className="text-xs text-muted-foreground">{issue.id} • {issue.time}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <Badge variant={issue.sev === "Sev1" ? "destructive" : issue.sev === "Sev2" ? "default" : "secondary"}>
                                            {issue.sev}
                                        </Badge>
                                    </td>
                                    <td className="p-4">{issue.domain}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <div className={cn("h-1.5 w-1.5 rounded-full", issue.status === "Active" ? "bg-red-500 animate-pulse" : "bg-orange-500")} />
                                            {issue.status}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <button className="text-xs text-primary underline-offset-4 hover:underline">View Lineage</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6 shadow-sm animate-in fade-in slide-in-from-right-4 duration-700">
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive text-destructive-foreground">
                            <AlertCircle className="h-6 w-6" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-destructive">SWAT Incident: INC-901</h3>
                            <p className="text-sm text-destructive/80">Automated SMS alerts dispatched to PHI compliance stewards.</p>
                            <div className="mt-3 flex items-center gap-4">
                                <Progress value={35} className="h-2 flex-1" />
                                <span className="text-xs font-medium text-destructive">Resolution: 35%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
