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

import { StencilSchema } from "@/lib/validations/insights";

export default function InsightsPage() {
    const [activeZone, setActiveZone] = useState<FunctionalZone>('Clinical Development');
    const [selectedStencil, setSelectedStencil] = useState<Stencil | null>(null);
    const [validationError, setValidationError] = useState<string | null>(null);

    // Hardening: Validate mock data on mount
    React.useEffect(() => {
        try {
            MOCK_STENCILS.forEach(stencil => StencilSchema.parse(stencil));
            console.log("[HARDENING] Insights Metadata Validated Successfully");
        } catch (error) {
            console.error("[HARDENING] Metadata Validation Failed:", error);
            setValidationError("One or more analytical stencils failed validation.");
        }
    }, []);

    if (validationError) {
        return (
            <div className="flex items-center justify-center h-full bg-slate-50">
                <div className="p-8 bg-card border border-destructive/20 rounded-lg shadow-sm text-center">
                    <h2 className="text-xl font-bold text-foreground mb-2">Service Temporarily Unavailable</h2>
                    <p className="text-muted-foreground mb-6">{validationError}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-colors"
                    >
                        Retry Load
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-full bg-background overflow-hidden">
            {/* Main Canvas Area */}
            <div className="flex-1 overflow-auto">
                <div className="max-w-6xl mx-auto p-8 space-y-12">
                    <InsightsHero />
                    <ZoneCanvas
                        zones={ZONES}
                        activeZone={activeZone}
                        onSelectZone={(zone) => {
                            setActiveZone(zone);
                            setSelectedStencil(null); // Reset selection when jumping zones
                        }}
                    />
                    <StencilExplorer
                        stencils={MOCK_STENCILS}
                        activeZone={activeZone}
                        selectedStencilId={selectedStencil?.id}
                        onSelect={setSelectedStencil}
                    />
                    <RecentDecisions results={MOCK_RESULTS} />
                </div>
            </div>

            {/* AI Concierge Sidebar */}
            <div className="w-96 border-l border-border bg-card flex flex-col flex-shrink-0 shadow-[0_0_40px_-15px_rgba(0,0,0,0.1)]">
                <InsightsAgentPanel
                    selectedStencil={selectedStencil}
                    onReset={() => setSelectedStencil(null)}
                />
            </div>
        </div>
    );
}
