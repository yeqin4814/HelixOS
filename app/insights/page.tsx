"use client"

import React, { useState } from 'react';
import { MOCK_STENCILS, Stencil, FunctionalZone } from "@/lib/insights-data";
import { MOCK_RESULTS } from "@/lib/insights-results";
import { InsightsAgentPanel } from "@/components/domain/insights/insights-agent-panel";
import { BrainCircuit, Activity, Globe, Scale } from "lucide-react";
import { InsightsHero, ZoneCanvas, StencilExplorer, RecentDecisions } from "@/components/domain/insights/page-components";

const ZONES: { name: FunctionalZone; icon: React.ElementType; color: string; description: string }[] = [
    {
        name: 'Clinical Development',
        icon: BrainCircuit,
        color: 'blue',
        description: 'Feasibility, Site Selection, and Diversity Planning.'
    },
    {
        name: 'Medical Affairs',
        icon: Activity,
        color: 'purple',
        description: 'Standard of Care evolution and Patient Journey mapping.'
    },
    {
        name: 'Market Access',
        icon: Scale,
        color: 'orange',
        description: 'Cost of Care, Budget Impact, and Comparative Effectiveness.'
    },
    {
        name: 'Commercial Insights',
        icon: Globe,
        color: 'emerald',
        description: 'Market Share, Switch Analysis, and Persistency.'
    }
];

export default function InsightsPage() {
    const [selectedStencil, setSelectedStencil] = useState<Stencil | null>(null);

    return (
        <div className="flex h-full bg-slate-50/30 overflow-hidden">
            {/* Main Canvas Area */}
            <div className="flex-1 overflow-auto">
                <div className="max-w-6xl mx-auto p-8 space-y-12">
                    <InsightsHero />
                    <ZoneCanvas zones={ZONES} />
                    <StencilExplorer
                        stencils={MOCK_STENCILS}
                        selectedStencilId={selectedStencil?.id}
                        onSelect={setSelectedStencil}
                    />
                    <RecentDecisions results={MOCK_RESULTS} />
                </div>
            </div>

            {/* AI Concierge Sidebar */}
            <div className="w-96 border-l border-slate-200 bg-white flex flex-col flex-shrink-0 shadow-[0_0_40px_-15px_rgba(0,0,0,0.1)]">
                <InsightsAgentPanel
                    selectedStencil={selectedStencil}
                    onReset={() => setSelectedStencil(null)}
                />
            </div>
        </div>
    );
}
