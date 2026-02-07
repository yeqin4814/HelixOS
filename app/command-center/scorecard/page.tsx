"use client"

import React from "react"
import { KPICard } from "@/components/domain/kpi-card"
import { BarChart3, TrendingUp, HandCoins, ShieldAlert } from "lucide-react"

export default function ScorecardPage() {
    return (
        <div className="flex flex-col gap-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <KPICard
                    title="Risk Avoided"
                    value="$2.4M"
                    trend="+$400K"
                    trendUp={true}
                    icon={ShieldAlert}
                />
                <KPICard
                    title="Efficiency Gained"
                    value="1,240h"
                    trend="+120h"
                    trendUp={true}
                    icon={TrendingUp}
                />
                <KPICard
                    title="Operational ROI"
                    value="4.2x"
                    trend="+0.3x"
                    trendUp={true}
                    icon={HandCoins}
                />
                <KPICard
                    title="Data Valuation"
                    value="$12.8M"
                    trend="+$1.2M"
                    trendUp={true}
                    icon={BarChart3}
                />
            </div>

            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <div className="flex flex-col gap-4">
                    <h2 className="text-xl font-semibold">Value Realization Tracker</h2>
                    <p className="text-sm text-muted-foreground">Justifying governance investment through automated ROI signals.</p>
                    <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-border">
                        <p className="text-muted-foreground">ROI and Value Scorecard visualization placeholder</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
