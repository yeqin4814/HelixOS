"use client"

import { motion } from "framer-motion"
import { KPICard } from "@/components/domain/kpi-card"
import { RiskHeatmap } from "@/components/domain/risk-heatmap"
import { AgentControlTab } from "@/components/domain/agent-control/agent-control-tab"
import { RequestsTab } from "@/components/domain/command-center/requests-tab"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Activity, AlertTriangle, CheckCircle2, DollarSign, Bell, LayoutDashboard, ChevronRight } from "lucide-react"
import { PolicyScoreCard } from "@/components/domain/command-center/policy-score-card"
import { BusinessValueCard } from "@/components/domain/command-center/business-value-card"
import { useMarketplace } from "@/components/domain/marketplace/marketplace-context"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/ui/page-header"


export default function CommandCenterPage() {
    const { issues } = useMarketplace()
    return (
        <div className="grid gap-4 w-full animate-in fade-in duration-700 pb-10">

            {/* KPI Row */}
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                <KPICard index={0} title="Quality Score" value="87%" trend="+2.4%" trendUp={true} icon={Activity} />
                <KPICard index={1} title="Risk Assets" value="12" trend="-3" trendUp={true} icon={AlertTriangle} />
                <KPICard index={2} title="SLA Compliance" value="99.2%" trend="+0.5%" trendUp={true} icon={CheckCircle2} />
                <KPICard index={3} title="Value Built" value="$4.2M" trend="+12%" trendUp={true} icon={DollarSign} />
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-7">
                {/* Risk Heatmap (Left 4 cols) */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="col-span-4 h-[400px] rounded-2xl glass border-border/50 p-4 shadow-sm overflow-hidden"
                >
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="font-heading font-bold text-sm tracking-tight uppercase text-muted-foreground/60 italic">Risk Distribution Topology</h3>
                        <div className="flex items-center gap-2 px-2 py-0.5 rounded-full bg-background/50 border text-[9px] font-bold uppercase tracking-widest text-primary">
                            Visual Matrix
                        </div>
                    </div>
                    <div className="h-full pb-8">
                        <RiskHeatmap />
                    </div>
                </motion.div>

                {/* Urgent Actions (Right 3 cols) */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                    className="col-span-3 h-[400px] rounded-2xl glass border-border/50 p-4 shadow-sm flex flex-col overflow-hidden"
                >
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-destructive/10 text-destructive">
                                <Bell className="h-5 w-5" />
                            </div>
                            <h3 className="font-heading font-bold text-lg tracking-tight uppercase text-destructive/80">
                                Global Pulse Alerts
                            </h3>
                        </div>
                        <div className="flex h-6 w-12 items-center justify-center rounded-full bg-destructive/10 border border-destructive/20 text-[10px] font-bold text-destructive">
                            LIVE
                        </div>
                    </div>

                    <div className="space-y-3 overflow-y-auto no-scrollbar flex-1 pr-1">
                        {issues.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground space-y-4">
                                <CheckCircle2 className="h-12 w-12 opacity-20" />
                                <p className="text-sm font-medium">All systems nominal.</p>
                            </div>
                        )}
                        {issues.map((issue, i) => (
                            <motion.div
                                key={issue.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6 + (i * 0.05) }}
                                className="group flex items-start gap-4 p-4 rounded-xl bg-background/40 border border-border/40 hover:bg-muted/40 transition-all hover:scale-[1.02] cursor-pointer"
                            >
                                <div className={cn(
                                    "mt-1 rotate-45 h-2 w-2 rounded-[2px]",
                                    issue.sev === "Sev1" ? "bg-destructive shadow-[0_0_8px_rgba(239,68,68,0.5)]" :
                                        issue.sev === "Sev2" ? "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" : "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                                )} />
                                <div className="flex-1">
                                    <h4 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-tight">
                                        {issue.title}
                                    </h4>
                                    <div className="flex items-center gap-3 mt-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                                        <span className="text-primary/70">{issue.id}</span>
                                        <span className="h-1 w-1 rounded-full bg-border" />
                                        <span>{issue.domain}</span>
                                        <span className="h-1 w-1 rounded-full bg-border" />
                                        <span>{issue.time}</span>
                                    </div>
                                </div>
                                <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-primary transition-colors self-center" />
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Secondary Metrics Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 pb-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.7 }}
                    className="col-span-3"
                >
                    <PolicyScoreCard />
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.8 }}
                    className="col-span-4"
                >
                    <BusinessValueCard />
                </motion.div>
            </div>
        </div>
    )
}
