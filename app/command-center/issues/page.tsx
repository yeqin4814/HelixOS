"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { KPICard } from "@/components/features/kpi-card"
import { AlertCircle, AlertTriangle, MessageSquare, CornerUpRight, Bell } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/atomic/badge"
import { Progress } from "@/components/atomic/progress"
import { Button } from "@/components/atomic/button"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import { CommandCenterTabShell } from "@/components/features/command-center/command-center-tab-shell"

import { MOCK_INCIDENTS } from "@/lib/data/mock-incidents"
import { Incident } from "@/lib/types/incident"

export default function IssuesPage() {
    const feedback = useFeedback()
    const [incidents] = useState<Incident[]>(MOCK_INCIDENTS)
    const [isDispatching, setIsDispatching] = useState(false)

    // Calculate Dynamic KPIs
    const openTotal = incidents.filter(i => i.status !== "Resolved").length
    const sev1Count = incidents.filter(i => i.severity === "Sev1").length
    const avgProgress = Math.round(incidents.reduce((sum, i) => sum + i.remediationProgress, 0) / incidents.length)

    // Most recent Sev1 for the SWAT banner
    const activeSev1 = incidents.find(i => i.severity === "Sev1" && i.status !== "Resolved")

    const handleDispatchAlerts = () => {
        setIsDispatching(true)
        setTimeout(() => {
            setIsDispatching(false)
            feedback.setSuccess(`Alerts Dispatched: SMS and Slack notifications sent to ${activeSev1?.domain} compliance stewards.`)
        }, 1500)
    }

    return (
        <CommandCenterTabShell
            title="Issues"
            subtitle="Exception triage queue with lineage context, remediation progress, and dispatch-ready incident actions."
        >
            <div className="flex flex-col gap-8">
                <InlineStatus feedback={feedback.feedback} />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <KPICard
                        title="Sev1 Incidents"
                        value={sev1Count.toString()}
                        trend="-1"
                        trendUp={true}
                        icon={<AlertCircle className="h-4 w-4" />}
                        className="border-destructive/20 bg-destructive/5 text-destructive font-bold"
                    />
                    <KPICard
                        title="Open Issues"
                        value={openTotal.toString()}
                        trend="+3"
                        trendUp={false}
                        icon={<AlertTriangle className="h-4 w-4" />}
                    />
                    <KPICard
                        title="Avg TTR"
                        value="1.4h"
                        trend="-0.5h"
                        trendUp={true}
                        icon={<CornerUpRight className="h-4 w-4" />}
                    />
                    <KPICard
                        title="Remediation Rate"
                        value={`${avgProgress}%`}
                        trend="+2%"
                        trendUp={true}
                        icon={<MessageSquare className="h-4 w-4" />}
                    />
                </div>

                <div className="flex flex-col gap-4">

                <div className="rounded-lg border border-border bg-card shadow-sm">
                    <div className="overflow-x-auto">
                    <table className="min-w-[760px] w-full text-sm text-foreground">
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
                            {incidents.map((incident) => (
                                <tr key={incident.id} className="hover:bg-muted/10 transition-colors group">
                                    <td className="p-4">
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-foreground group-hover:text-primary transition-colors">{incident.title}</span>
                                            <span className="text-[11px] text-muted-foreground font-mono">{incident.id} • {new Date(incident.detectedAt).toLocaleTimeString()}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <Badge variant={incident.severity === "Sev1" ? "destructive" : incident.severity === "Sev2" ? "default" : "secondary"} className="text-[10px] font-bold">
                                            {incident.severity}
                                        </Badge>
                                    </td>
                                    <td className="p-4 text-xs">{incident.domain}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2 text-xs">
                                            <div className={cn("h-1.5 w-1.5 rounded-full",
                                                incident.status === "Active" ? "bg-red-500 animate-pulse" :
                                                    incident.status === "Investigating" ? "bg-orange-500" : "bg-emerald-500")} />
                                            {incident.status}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <Link
                                            href={`/command-center/lineage?incidentId=${incident.id}`}
                                            className="text-[12px] font-bold text-primary hover:underline flex items-center gap-1"
                                        >
                                            View Lineage
                                            <CornerUpRight className="h-3 w-3" />
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    </div>
                </div>

                    {activeSev1 && (
                        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-6 shadow-lg shadow-destructive/5 animate-in fade-in slide-in-from-right-4 duration-700 motion-reduce:animate-none">
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-lg shadow-destructive/20 shrink-0">
                                    <AlertCircle className="h-6 w-6" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-2">
                                        <div>
                                            <h3 className="font-bold text-destructive flex items-center gap-2 lowercase tracking-tight">
                                                <span className="uppercase">SWAT Incident:</span> {activeSev1.id}
                                            </h3>
                                            <p className="text-xs text-destructive/80 font-medium">{activeSev1.title}</p>
                                        </div>
                                        <Button
                                            size="sm"
                                            className="h-8 bg-destructive hover:bg-destructive/90 text-destructive-foreground text-[10px] font-extrabold uppercase gap-1.5"
                                            onClick={handleDispatchAlerts}
                                            disabled={isDispatching}
                                        >
                                            <Bell className={cn("h-3 w-3", isDispatching && "animate-bounce")} />
                                            {isDispatching ? "Dispatching…" : "Dispatch Alerts"}
                                        </Button>
                                    </div>
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between text-[11px] font-bold uppercase text-destructive/60">
                                            <span>Remediation Lifecycle</span>
                                            <span>{activeSev1.remediationProgress}% Complete</span>
                                        </div>
                                        <Progress value={activeSev1.remediationProgress} className="h-1.5 bg-destructive/10" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </CommandCenterTabShell>
    )
}
