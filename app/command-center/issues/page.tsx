"use client"

import React from "react"
import { KPICard } from "@/components/domain/kpi-card"
import { AlertCircle, AlertTriangle, MessageSquare, CornerUpRight } from "lucide-react"

export default function IssuesPage() {
    return (
        <div className="flex flex-col gap-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <KPICard
                    title="Sev1 Incidents"
                    value="2"
                    trend="-1"
                    trendUp={true}
                    icon={AlertCircle}
                    className="border-destructive/20"
                />
                <KPICard
                    title="Open Issues"
                    value="24"
                    trend="+3"
                    trendUp={false}
                    icon={AlertTriangle}
                />
                <KPICard
                    title="Avg Resolve Time"
                    value="4.2h"
                    trend="-1.5h"
                    trendUp={true}
                    icon={CornerUpRight}
                />
                <KPICard
                    title="Remediation Rate"
                    value="94%"
                    trend="+2%"
                    trendUp={true}
                    icon={MessageSquare}
                />
            </div>

            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <div className="flex flex-col gap-4">
                    <h2 className="text-xl font-semibold">Rapid Issue Triage</h2>
                    <p className="text-sm text-muted-foreground">Centralized issue log and remediation workflow.</p>
                    <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-border">
                        <p className="text-muted-foreground">Issue tracking system placeholder</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
