"use client"

import React from "react"
import { KPICard } from "@/components/domain/kpi-card"
import { RiskHeatmap } from "@/components/domain/risk-heatmap"
import { Activity, AlertTriangle, CheckCircle2, DollarSign } from "lucide-react"
import { PolicyScoreCard } from "@/components/domain/command-center/policy-score-card"
import { BusinessValueCard } from "@/components/domain/command-center/business-value-card"
import { AnimatedSection } from "@/components/ui/animated-section"
import { UrgentActionsList } from "@/components/domain/command-center/urgent-actions-list"
import { PersonaGuard } from "@/components/shell/persona-guard"

import { PageHeader } from "@/components/ui/page-header"

export default function CommandCenterPage() {
    return (
        <PersonaGuard requiredRole="admin">
            <div className="flex flex-col gap-6 w-full animate-in fade-in duration-700 tabular-nums text-wrap-balance">
                <PageHeader 
                    title="Command Center"
                    description="Think Bigger, Search Faster — Global Operations Dashboard"
                    icon={Activity}
                    badge="Active Session"
                    badgeVariant="indigo"
                />
                
                {/* KPI Row */}
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
                    <KPICard index={0} title="Quality Score" value="87%" trend="+2.4%" trendUp={true} icon={<Activity className="h-4 w-4" />} />
                    <KPICard index={1} title="Risk Assets" value="12" trend="-3" trendUp={true} icon={<AlertTriangle className="h-4 w-4" />} />
                    <KPICard index={2} title="SLA Compliance" value="99.2%" trend="+0.5%" trendUp={true} icon={<CheckCircle2 className="h-4 w-4" />} />
                    <KPICard index={3} title="Value Built" value="$4.2M" trend="+12%" trendUp={true} icon={<DollarSign className="h-4 w-4" />} />
                </div>

                {/* Main Content Grid */}
                <div className="grid gap-6 grid-cols-1 xl:grid-cols-7 text-foreground">
                    {/* Risk Heatmap (Left 4 cols) */}
                    <AnimatedSection
                        delay={0.1}
                        animation="fade-up"
                        className="xl:col-span-4 h-[440px] rounded-3xl bg-card border border-border p-6 shadow-sm overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-heading font-black text-xs tracking-[0.2em] uppercase text-muted-foreground/60 italic text-wrap-balance">Risk Distribution Topology</h3>
                            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-muted/40 border border-border text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                                Visual Matrix
                            </div>
                        </div>
                        <div className="h-full pb-10">
                            <RiskHeatmap />
                        </div>
                    </AnimatedSection>

                    {/* Urgent Actions (Right 3 cols) */}
                    <AnimatedSection
                        delay={0.2}
                        animation="fade-left"
                        className="xl:col-span-3 h-[440px] rounded-3xl bg-card border border-border p-6 shadow-sm flex flex-col overflow-hidden"
                    >
                        <UrgentActionsList />
                    </AnimatedSection>
                </div>

                {/* Secondary Metrics Grid */}
                <div className="grid gap-6 grid-cols-1 xl:grid-cols-7">
                    <AnimatedSection
                        delay={0.3}
                        animation="fade-up"
                        className="xl:col-span-3"
                    >
                        <PolicyScoreCard />
                    </AnimatedSection>

                    <AnimatedSection
                        delay={0.4}
                        animation="fade-up"
                        className="xl:col-span-4"
                    >
                        <BusinessValueCard />
                    </AnimatedSection>
                </div>
            </div>
        </PersonaGuard>
    )
}

