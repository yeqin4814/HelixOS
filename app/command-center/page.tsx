import { KPICard } from "@/components/domain/kpi-card"
import { RiskHeatmap } from "@/components/domain/risk-heatmap"
import { Activity, AlertTriangle, CheckCircle2, DollarSign } from "lucide-react"
import { PolicyScoreCard } from "@/components/domain/command-center/policy-score-card"
import { BusinessValueCard } from "@/components/domain/command-center/business-value-card"
import { AnimatedSection } from "@/components/ui/animated-section"
import { UrgentActionsList } from "@/components/domain/command-center/urgent-actions-list"

export default function CommandCenterPage() {
    return (
        <div className="grid gap-4 w-full animate-in fade-in duration-700 pb-10">

            {/* KPI Row */}
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                <KPICard index={0} title="Quality Score" value="87%" trend="+2.4%" trendUp={true} icon={<Activity className="h-4 w-4" />} />
                <KPICard index={1} title="Risk Assets" value="12" trend="-3" trendUp={true} icon={<AlertTriangle className="h-4 w-4" />} />
                <KPICard index={2} title="SLA Compliance" value="99.2%" trend="+0.5%" trendUp={true} icon={<CheckCircle2 className="h-4 w-4" />} />
                <KPICard index={3} title="Value Built" value="$4.2M" trend="+12%" trendUp={true} icon={<DollarSign className="h-4 w-4" />} />
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-7">
                {/* Risk Heatmap (Left 4 cols) */}
                <AnimatedSection
                    delay={0.4}
                    animation="fade-up"
                    className="col-span-4 h-[400px] rounded-2xl glass border-border/50 p-4 shadow-sm overflow-hidden"
                >
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="font-heading font-bold text-sm tracking-tight uppercase text-muted-foreground/60 italic">Risk Distribution Topology</h3>
                        <div className="flex items-center gap-2 px-2 py-0.5 rounded-full bg-background/50 border text-[9px] font-bold uppercase tracking-widest text-primary">
                            Visual Matrix
                        </div>
                    </div>
                    <div className="h-full pb-8">
                        {/* 
                            Note: RiskHeatmap internally might be a client component 
                            if it uses highcharts/recharts, but wrapping it in SSR layout saves parsing overhead.
                        */}
                        <RiskHeatmap />
                    </div>
                </AnimatedSection>

                {/* Urgent Actions (Right 3 cols) */}
                <AnimatedSection
                    delay={0.5}
                    animation="fade-left"
                    className="col-span-3 h-[400px] rounded-2xl glass border-border/50 p-4 shadow-sm flex flex-col overflow-hidden"
                >
                    <UrgentActionsList />
                </AnimatedSection>
            </div>

            {/* Secondary Metrics Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 pb-12">
                <AnimatedSection
                    delay={0.7}
                    animation="fade-up"
                    className="col-span-3"
                >
                    <PolicyScoreCard />
                </AnimatedSection>

                <AnimatedSection
                    delay={0.8}
                    animation="fade-up"
                    className="col-span-4"
                >
                    <BusinessValueCard />
                </AnimatedSection>
            </div>
        </div>
    )
}

