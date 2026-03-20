"use client"

import React from "react"
import { HubHeader } from "./components/hub-header"
import { QuickStats } from "./components/quick-stats"
import { BenchmarkingPanel } from "./components/benchmarking-panel"
import { StrategicForesight } from "./components/strategic-foresight"
import { LiveStreams } from "./components/live-streams"
import { useCompetitiveHub } from "./hooks/use-competitive-hub"

export default function CompetitiveHubPage() {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { activeTab, setActiveTab } = useCompetitiveHub()

    return (
        <div className="flex flex-col min-h-screen bg-slate-950 text-slate-300 p-8 font-inter overflow-y-auto">
            <HubHeader />
            <QuickStats />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2">
                    <BenchmarkingPanel />
                </div>

                <div className="space-y-12">
                    <StrategicForesight />
                    <LiveStreams />
                </div>
            </div>
        </div>
    )
}
