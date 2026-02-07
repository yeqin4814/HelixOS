"use client"

import React from "react"
import { KPICard } from "@/components/domain/kpi-card"
import { Activity, Clock, Zap, BarChart2, ShieldAlert } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function MonitoringPage() {
    return (
        <div className="flex flex-col gap-8">
            <Alert className="border-blue-500/50 bg-blue-500/10 text-blue-700 dark:text-blue-400">
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>Active Pipeline Monitoring</AlertTitle>
                <AlertDescription>
                    Real-time ingestion health tracking for 1,248 critical data elements (CDEs).
                </AlertDescription>
            </Alert>

            <div className="grid gap-4 md:grid-cols-4">
                <KPICard
                    title="Pipeline Freshness"
                    value="99.2%"
                    trend="+0.4%"
                    trendUp={true}
                    icon={Clock}
                />
                <KPICard
                    title="Ingestion Latency"
                    value="12m"
                    trend="-2m"
                    trendUp={true}
                    icon={Zap}
                />
                <KPICard
                    title="Data Drift Index"
                    value="0.12"
                    trend="-0.02"
                    trendUp={true}
                    icon={BarChart2}
                />
                <KPICard
                    title="SLA Compliance"
                    value="99.8%"
                    trend="+0.1%"
                    trendUp={true}
                    icon={Activity}
                />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                    <h3 className="text-lg font-semibold mb-4">Clinical Trial Data Latency</h3>
                    <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border bg-muted/50">
                        <p className="text-sm text-muted-foreground italic">Real-time latency trend visualization</p>
                    </div>
                </div>
                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                    <h3 className="text-lg font-semibold mb-4">Patient Enrollment Drift</h3>
                    <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border bg-muted/50">
                        <p className="text-sm text-muted-foreground italic">Statistical distribution shift visualization</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
