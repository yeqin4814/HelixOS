"use client"

import React from "react"
import dynamic from "next/dynamic"
import { AlertTriangle, CheckCircle2, DollarSign } from "lucide-react"
import { KPICard } from "@/components/features/kpi-card"
import { PolicyScoreCard } from "@/components/features/command-center/policy-score-card"
import { BusinessValueCard } from "@/components/features/command-center/business-value-card"
import { AnimatedSection } from "@/components/atomic/animated-section"
import { UrgentActionsList } from "@/components/features/command-center/urgent-actions-list"
import { PersonaGuard } from "@/components/layout/persona-guard"

const RiskHeatmap = dynamic(() => import("@/components/features/risk-heatmap").then(mod => mod.RiskHeatmap), { ssr: false });

export default function CommandCenterPage() {
    return (
        <PersonaGuard requiredRole="admin">
            <div className="flex flex-col gap-8 w-full animate-in fade-in duration-700 tabular-nums text-wrap-balance">

                {/* KPI Row */}
                <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 pt-4">
                    <KPICard index={0} title="Quality Score" value="87%" trend="+2.4%" trendUp={true} icon={<CheckCircle2 className="h-4 w-4" />} />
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
                        className="xl:col-span-4 h-[440px] rounded-[2.5rem] glass-premium p-8 shadow-premium overflow-hidden border-white/40 dark:border-white/10"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-heading font-black text-[10px] tracking-[0.2em] uppercase text-primary/60 italic text-wrap-balance">Risk Distribution Topology</h3>
                            <div className="flex items-center gap-2 px-3 py-1 rounded-full glass-premium border-white/50 text-[9px] font-black uppercase tracking-widest text-primary shadow-sm">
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
                        className="xl:col-span-3 h-[440px] rounded-[2.5rem] glass-premium p-8 shadow-premium flex flex-col overflow-hidden border-white/40 dark:border-white/10"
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

