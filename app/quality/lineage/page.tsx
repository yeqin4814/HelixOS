"use client"

import { useState } from "react"
import { KPICard } from "@/components/domain/kpi-card"
import { ShieldCheck, Activity, Bot, Radar } from "lucide-react"
import { ImpactRadar } from "./components/impact-radar"
import { LineageDAG } from "./components/lineage-dag"
import { ActiveChains } from "./components/active-chains"
import { CrossModuleLinks } from "./components/cross-module-links"
import { BLAST_RADIUS_SCENARIOS, LINEAGE_CHAINS, DAG_NODES, CROSS_MODULE_LINKS } from "./lineage-data"

export default function LineagePage() {
    const [selectedChain, setSelectedChain] = useState<string | null>(null)

    return (
        <div className="flex flex-col gap-6">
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
