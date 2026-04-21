"use client"

import React from "react"
import { QualityKPIHeader } from "@/components/features/command-center/quality-center/QualityKPIHeader"
import { AssetGovernanceTable } from "@/components/features/command-center/quality-center/AssetGovernanceTable"
import { TrustIndexHeatmap } from "@/components/features/command-center/quality-center/TrustIndexHeatmap"
import { QualityRemediationFeed } from "@/components/features/command-center/quality-center/QualityRemediationFeed"
import { QualitySidebar } from "@/components/features/command-center/quality-center/QualitySidebar"
import { ModelTrustPanel } from "@/components/features/command-center/quality-center/ModelTrustPanel"
import { RecentIncidents } from "@/components/features/quality/recent-incidents"

export default function QualitySubPage() {
    return (
        <div className="flex flex-col gap-8 animate-in fade-in duration-700 tabular-nums min-w-0">
            {/* Top Level KPIs */}
            <QualityKPIHeader />

            <div className="flex flex-col xl:flex-row gap-8 min-w-0">
                {/* Main Operations Area */}
                <div className="flex-1 flex flex-col gap-8 min-w-0">
                    {/* Visual Insights Grid */}
                    <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3 min-w-0 overflow-hidden">
                        <TrustIndexHeatmap />
                        <QualityRemediationFeed />
                        <RecentIncidents />
                    </div>

                    {/* Model Trust Boundary (Unified Governance) */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-bold font-heading text-wrap-balance">Model Trust & Safety</h2>
                            <div className="h-1px flex-1 bg-slate-100 dark:bg-slate-800" />
                        </div>
                        <ModelTrustPanel />
                    </div>

                    {/* Asset Inventory */}
                    <AssetGovernanceTable />
                </div>

                {/* Agent Sidebar */}
                <QualitySidebar />
            </div>
        </div>
    )
}
