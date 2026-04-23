"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { KPICard } from "@/components/features/kpi-card"
import { ShieldCheck, Activity, Bot, Radar, GitBranch, Share2, AlertCircle } from "lucide-react"
import { PageHeader } from "@/components/atomic/page-header"
import { BLAST_RADIUS_SCENARIOS, LINEAGE_CHAINS, DAG_NODES, CROSS_MODULE_LINKS } from "./lineage-data"

const ImpactRadar = dynamic(() => import("./components/impact-radar").then(mod => mod.ImpactRadar), { ssr: false });
const LineageDAG = dynamic(() => import("./components/lineage-dag").then(mod => mod.LineageDAG), { ssr: false });
const ActiveChains = dynamic(() => import("./components/active-chains").then(mod => mod.ActiveChains), { ssr: false });
const CrossModuleLinks = dynamic(() => import("./components/cross-module-links").then(mod => mod.CrossModuleLinks), { ssr: false });

export default function LineagePage() {
    const [selectedChain, setSelectedChain] = useState<string | null>(null)

    return (
        <div className="flex flex-col gap-8 animate-in fade-in duration-700">
            <PageHeader
                title="Lineage"
                secondaryTitle="& Impact"
                description="Cross-domain dependency mapping, blast radius simulation, and transitive risk orchestration."
                badge="Active Simulations: 3"
                badgeVariant="violet"
                icon={GitBranch}
                size="compact"
            >
                <div className="flex gap-4">
                    <div className="bg-card/40 backdrop-blur-md border border-border/50 rounded-xl p-3 px-4 flex items-center gap-4 group shadow-sm">
                        <div className="p-2 bg-violet-500/10 rounded-lg text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform border border-violet-500/20">
                            <Share2 className="h-4 w-4" />
                        </div>
                        <div>
                            <div className="text-xl font-black text-foreground font-mono leading-none">2.4k</div>
                            <div className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60 mt-1">Nodes</div>
                        </div>
                    </div>
                    <div className="bg-card/40 backdrop-blur-md border border-border/50 rounded-xl p-3 px-4 flex items-center gap-4 group shadow-sm">
                        <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform border border-emerald-500/20">
                            <Activity className="h-4 w-4" />
                        </div>
                        <div>
                            <div className="text-xl font-black text-foreground font-mono leading-none">94%</div>
                            <div className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60 mt-1">Health</div>
                        </div>
                    </div>
                </div>
            </PageHeader>

            {/* KPI Row (Executive View) */}
            <div className="grid gap-4 md:grid-cols-4">
                <KPICard title="Enterprise Risk Score" value="A-" trend="+0.2" trendUp={true} icon={<ShieldCheck className="h-4 w-4" />} />
                <KPICard title="Data Capital at Risk" value="$2.45M" trend="-$100K" trendUp={true} icon={<Activity className="h-4 w-4" />} />
                <KPICard title="Global Automation Rate" value="94.2%" trend="+2.1%" trendUp={true} icon={<Bot className="h-4 w-4" />} />
                <KPICard title="Cross-Domain Impact Events" value="3" trend="-2" trendUp={true} icon={<Radar className="h-4 w-4" />} />
            </div>

            {/* Main Content: 2-column layout */}
            <div className="grid gap-6 lg:grid-cols-5">
                <div className="lg:col-span-3 flex flex-col gap-6">
                    <ImpactRadar scenarios={Object.values(BLAST_RADIUS_SCENARIOS)} />
                    <LineageDAG nodes={DAG_NODES} />
                </div>

                <div className="lg:col-span-2 flex flex-col gap-6">
                    <ActiveChains
                        chains={LINEAGE_CHAINS}
                        selectedChainId={selectedChain}
                        onSelectChain={setSelectedChain}
                    />
                    <CrossModuleLinks links={CROSS_MODULE_LINKS} />
                </div>
            </div>
        </div>
    )
}
