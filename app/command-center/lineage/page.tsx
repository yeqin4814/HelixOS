"use client"

import { useState } from "react"
import { KPICard } from "@/components/domain/kpi-card"
import { GitBranch, AlertTriangle, Database, Radar } from "lucide-react"
import { ImpactRadar } from "./components/impact-radar"
import { LineageDAG } from "./components/lineage-dag"
import { ActiveChains } from "./components/active-chains"
import { CrossModuleLinks } from "./components/cross-module-links"
import { IMPACT_EVENTS, LINEAGE_CHAINS, DAG_NODES, CROSS_MODULE_LINKS } from "./lineage-data"

export default function LineagePage() {
    const [selectedChain, setSelectedChain] = useState<string | null>(null)

    return (
        <div className="flex flex-col gap-6">
            {/* KPI Row */}
            <div className="grid gap-4 md:grid-cols-4">
                <KPICard title="Tracked Assets" value="1,284" trend="+24" trendUp={true} icon={Database} />
                <KPICard title="Active Lineage Chains" value="347" trend="+8" trendUp={true} icon={GitBranch} />
                <KPICard title="Drift Alerts" value="3" trend="+1" trendUp={false} icon={AlertTriangle} />
                <KPICard title="Avg Impact Radius" value="9.4" trend="-1.2" trendUp={true} icon={Radar} />
            </div>

            {/* Main Content: 2-column layout */}
            <div className="grid gap-6 lg:grid-cols-5">
                <div className="lg:col-span-3 flex flex-col gap-6">
                    <ImpactRadar events={IMPACT_EVENTS} />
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
