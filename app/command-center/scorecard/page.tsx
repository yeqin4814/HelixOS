"use client"

import React from "react"
import { KPICard } from "@/components/features/kpi-card"
import { BarChart3, TrendingUp, HandCoins, ShieldAlert } from "lucide-react"
import { Badge } from "@/components/atomic/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/atomic/tabs"
import { AgentImpactGrid } from "@/components/features/roi/agent-impact-grid"
import { BusinessInitiativesTable } from "@/components/features/roi/business-initiatives-table"

const ROI_DATA = [
    { label: "R&D", value: "$1.4M", efficiency: "640h", automation: "72%", health: 94 },
    { label: "Commercial", value: "$850K", efficiency: "420h", automation: "65%", health: 88 },
    { label: "Supply Chain", value: "$150K", efficiency: "180h", automation: "45%", health: 82 },
]

export default function ScorecardPage() {
    return (
        <div className="flex flex-col gap-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <KPICard
                    title="Risk Avoided"
                    value="$2.4M"
                    trend="+$400K"
                    trendUp={true}
                    icon={<ShieldAlert className="h-4 w-4" />}
                    className="bg-emerald-500/5 border-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                />
                <KPICard
                    title="Efficiency Gained"
                    value="1,240h"
                    trend="+120h"
                    trendUp={true}
                    icon={<TrendingUp className="h-4 w-4" />}
                />
                <KPICard
                    title="Operational ROI"
                    value="4.2x"
                    trend="+0.3x"
                    trendUp={true}
                    icon={<HandCoins className="h-4 w-4" />}
                />
                <KPICard
                    title="Data Valuation"
                    value="$12.8M"
                    trend="+$1.2M"
                    trendUp={true}
                    icon={<BarChart3 className="h-4 w-4" />}
                />
            </div>

            <Tabs defaultValue="all" className="space-y-6">
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <h1 className="text-xl font-bold">Value Realization Tracker</h1>
                            <p className="text-sm text-muted-foreground">Automated ROI signals and domain-specific impact.</p>
                        </div>
                        <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
                            <TabsTrigger value="all">Enterprise View</TabsTrigger>
                            <TabsTrigger value="domains">By Domain</TabsTrigger>
                            <TabsTrigger value="initiatives">Initiatives Map</TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="all" className="mt-0 space-y-4">
                        <div className="rounded-lg border border-border bg-card p-8 shadow-sm">
                            <div className="grid gap-8 md:grid-cols-3">
                                <div className="flex flex-col gap-2">
                                    <span className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Total Value Delivered</span>
                                    <span className="text-4xl font-bold tracking-tight">$2.4M</span>
                                    <span className="text-xs text-success font-semibold flex items-center gap-1">
                                        <TrendingUp className="h-3 w-3" />
                                        15.4% vs Last Quarter
                                    </span>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <span className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Manual Hours Eliminated</span>
                                    <span className="text-4xl font-bold tracking-tight">1,240h</span>
                                    <span className="text-xs text-success font-semibold flex items-center gap-1">
                                        <TrendingUp className="h-3 w-3" />
                                        8.2% vs Last Quarter
                                    </span>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <span className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Risk-Adjusted ROI</span>
                                    <span className="text-4xl font-bold tracking-tight">4.2x</span>
                                    <span className="text-xs text-success font-semibold flex items-center gap-1">
                                        <TrendingUp className="h-3 w-3" />
                                        6.1% vs Last Quarter
                                    </span>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="initiatives" className="mt-0 space-y-6">
                        <div className="grid gap-6">
                            <BusinessInitiativesTable />
                            <div className="pt-2">
                                <h3 className="text-lg font-semibold mb-4">Agent Direct Impact</h3>
                                <AgentImpactGrid />
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="domains" className="mt-0">
                        <div className="grid gap-4 md:grid-cols-3">
                            {ROI_DATA.map((domain) => (
                                <div key={domain.label} tabIndex={0} className="group rounded-lg border border-border bg-card p-6 shadow-sm hover:border-primary/50 transition-colors focus-ring">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-bold text-lg">{domain.label}</h3>
                                        <Badge variant="outline" className="group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                            {domain.health}% Health
                                        </Badge>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Value Realized</span>
                                            <span className="font-semibold text-emerald-600 dark:text-emerald-400">{domain.value}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Efficiency</span>
                                            <span className="font-semibold">{domain.efficiency}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Automation</span>
                                            <span className="font-semibold">{domain.automation}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    )
}
