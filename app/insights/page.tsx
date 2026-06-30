"use client"

import React, { useState } from 'react';
import { MOCK_STENCILS, Stencil, FunctionalZone } from "@/lib/data/insights-data";
import { MOCK_RESULTS } from "@/lib/data/insights-results";
import { InsightsAgentPanel } from "@/components/features/insights/insights-agent-panel";
import { BrainCircuit, Activity, Globe, Scale, Sparkles } from "lucide-react";
import { Button } from "@/components/atomic/button";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/atomic/page-header";
import { ZoneCanvas, StencilExplorer, RecentDecisions } from "@/components/features/insights/page-components";
import { useSignalDiscovery } from "@/lib/hooks/use-signal-discovery";
import { SignalBeacon } from "@/components/features/insights/signal-beacon";
import { ExecutiveBriefing } from "@/components/features/insights/executive-briefing";
import { useRouter } from "next/navigation";
import { InsightSignal } from "@/lib/insights/signals";
import { useAuth } from "@/components/auth-context";
import { RouteResilienceBoundary } from "@/components/layout/route-resilience-boundary";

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
    },
    {
        name: 'MedTech R&D',
        icon: BrainCircuit,
        color: 'blue',
        description: 'Device Usability, Ergonomics, and Iterative Design.'
    },
    {
        name: 'MedTech Commercial',
        icon: Activity,
        color: 'purple',
        description: 'Hospital Value Analysis and Predictive Maintenance.'
    }
];

import { StencilSchema } from "@/lib/validations/insights";

export default function InsightsPage() {
    const { isMedTechUser } = useAuth();
    
    const filteredZones = ZONES.filter(zone => 
        isMedTechUser ? zone.name.startsWith('MedTech') : !zone.name.startsWith('MedTech')
    );

    const [activeZone, setActiveZone] = useState<FunctionalZone>(
        isMedTechUser ? 'MedTech R&D' : 'Clinical Development'
    );
    const [selectedStencil, setSelectedStencil] = useState<Stencil | null>(null);
    const [validationError, setValidationError] = useState<string | null>(null);
    const [results, setResults] = useState<any[]>([]);
    const router = useRouter();
    const {
        signals,
        isScanning,
        hasNewSignals,
        selectedSignal,
        selectSignal
    } = useSignalDiscovery();

    const handleVerifyRigor = (signal: InsightSignal) => {
        // Handover logic: Navigate to Evidence Center with PICO context
        const queryParams = new URLSearchParams({
            mode: 'create',
            population: signal.pico?.population || '',
            intervention: signal.pico?.intervention || '',
            comparator: signal.pico?.comparator || '',
            outcome: signal.pico?.outcome || '',
            source: 'Insights Alpha',
            signalId: signal.id
        });
        router.push(`/evidence-center?${queryParams.toString()}`);
    };

    const fetchResults = async () => {
        try {
            const res = await fetch('/api/insights/results');
            const data = await res.json();
            if (data.results) {
                setResults(data.results);
            }
        } catch (error) {
            console.error("Failed to fetch insight results", error);
        }
    };

    // Hardening: Validate mock data on mount and fetch real results
    React.useEffect(() => {
        try {
            MOCK_STENCILS.forEach(stencil => StencilSchema.parse(stencil));
            console.log("[HARDENING] Insights Metadata Validated Successfully");
            fetchResults();
        } catch (error) {
            console.error("[HARDENING] Metadata Validation Failed:", error);
            setValidationError("One or more analytical stencils failed validation.");
        }
    }, []);


    if (validationError) {
        return (
            <div className="flex items-center justify-center h-full bg-background/50 backdrop-blur-md">
                <div className="p-10 bg-card border border-destructive/30 rounded-lg shadow-2xl text-center max-w-sm">
                    <div className="h-16 w-16 bg-destructive/10 rounded-lg flex items-center justify-center mx-auto mb-6">
                        <Scale className="h-8 w-8 text-destructive" />
                    </div>
                    <h2 className="text-xl font-black text-foreground mb-3 uppercase tracking-tight">System Integrity Fault</h2>
                    <p className="text-muted-foreground text-sm mb-8 leading-relaxed">{validationError}</p>
                    <Button
                        onClick={() => window.location.reload()}
                        className="w-full h-12 rounded-lg font-black uppercase tracking-widest transition-all"
                    >
                        Re-validate Metadata
                    </Button>
                </div>
            </div>
        );
    }

        return (
            <RouteResilienceBoundary
                routeKey="insights"
                routeFallbackTitle="Insights"
                routeFallbackDescription="The Insights workspace hit an isolated child failure. The route shell remains available while the failing panel is contained."
            >
        <div className="flex h-full bg-background overflow-hidden">
            {/* Main Canvas Area */}
            <div className="flex-1 overflow-auto px-4 sm:px-6 lg:px-8 pt-4 pb-10">
                <div className="max-w-full mx-auto space-y-12">
                    <PageHeader
                        title="Insights"
                        secondaryTitle="Center"
                        description="Democratize RWD Intelligence through pre-validated analytical stencils. Bridge the gap between raw data and commercial outcomes."
                        badge="RWD Intelligence"
                        badgeVariant="emerald"
                        icon={Sparkles}
                    >
                        <SignalBeacon
                            hasNewSignals={hasNewSignals}
                            isScanning={isScanning}
                            onClick={() => {
                                if (signals.length > 0) {
                                    selectSignal(signals[0]);
                                }
                            }}
                        />
                    </PageHeader>
                    <ZoneCanvas
                        zones={filteredZones}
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
                    <RecentDecisions results={results.length > 0 ? results : MOCK_RESULTS} />

                </div>
            </div>

            {/* AI Concierge Sidebar */}
            <div className="w-96 border-l border-border bg-card/80 backdrop-blur-xl flex flex-col flex-shrink-0 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-primary/5 pointer-events-none opacity-50" />
                <InsightsAgentPanel
                    selectedStencil={selectedStencil}
                    onReset={() => setSelectedStencil(null)}
                />
            </div>

            {/* Alpha Expansion: Executive Briefing Modal */}
            <ExecutiveBriefing
                signal={selectedSignal}
                onClose={() => selectSignal(null)}
                onVerifyRigor={handleVerifyRigor}
            />
                </div>
            </RouteResilienceBoundary>
    );
}
