
import React from 'react';
import { Sparkles, LayoutGrid, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { FunctionalZone, Stencil } from "@/lib/insights-data";
import { InsightResult } from "@/lib/insights-results";
import { ZoneCard } from "./zone-card";
import { StencilCard } from "./stencil-card";
import { InsightCard } from "./insight-card";

export function InsightsHero() {
    return (
        <div className="text-center space-y-4 mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-4">
                <Sparkles className="h-3.5 w-3.5" />
                Insights Decision Board
            </div>
            <h1 className="text-3xl font-extrabold text-foreground tracking-tight lg:text-4xl">
                Democratize RWD Intelligence
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Generate actionable business logic through pre-validated templates.
                Bridging the gap between raw data and commercial decisions.
            </p>
        </div>
    );
}

interface ZoneCanvasProps {
    zones: { name: FunctionalZone; icon: any; color: string; description: string }[];
    activeZone: FunctionalZone;
    onSelectZone: (zone: FunctionalZone) => void;
}

export function ZoneCanvas({ zones, activeZone, onSelectZone }: ZoneCanvasProps) {
    const { showToast } = useToast()
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                        Functional Decision Zones
                    </h2>
                    <p className="text-xs text-muted-foreground">Select a zone to explore specialized analytical stencils</p>
                </div>
                <Button variant="outline" size="sm" className="h-8 border-border text-xs font-bold text-muted-foreground gap-1.5 shadow-sm" onClick={() => showToast({ title: "View All Stencils", description: "Opening full stencil directory...", type: "info" })}>
                    <LayoutGrid className="h-3.5 w-3.5" />
                    View All Stencils
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {zones.map((zone) => (
                    <div
                        key={zone.name}
                        onClick={() => onSelectZone(zone.name)}
                        className={`transition-all rounded-xl ${activeZone === zone.name ? 'ring-2 ring-emerald-500 shadow-md transform scale-105' : 'opacity-70 hover:opacity-100'}`}
                    >
                        <ZoneCard
                            icon={zone.icon}
                            title={zone.name}
                            description={zone.description}
                            color={zone.color}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}

interface StencilExplorerProps {
    stencils: Stencil[];
    activeZone: FunctionalZone;
    selectedStencilId?: string;
    onSelect: (stencil: Stencil) => void;
}

export function StencilExplorer({ stencils, activeZone, selectedStencilId, onSelect }: StencilExplorerProps) {
    const filteredStencils = stencils.filter(s => s.functionalZone === activeZone);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
                <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                    Featured Stencils: {activeZone}
                </h2>
                <Badge variant="secondary" className="bg-muted text-muted-foreground border-none font-bold">
                    {filteredStencils.length} Available
                </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredStencils.map((stencil) => (
                    <StencilCard
                        key={stencil.id}
                        stencil={stencil}
                        isSelected={selectedStencilId === stencil.id}
                        onClick={() => onSelect(stencil)}
                    />
                ))}
            </div>
        </div>
    );
}

interface RecentDecisionsProps {
    results: InsightResult[];
}

export function RecentDecisions({ results }: RecentDecisionsProps) {
    const { showToast } = useToast()
    return (
        <div className="space-y-6 pb-8">
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                    Recent Decisions
                </h2>
                <Button variant="link" className="text-emerald-600 font-bold text-xs p-0 h-auto" onClick={() => showToast({ title: "Decision Log", description: "Navigating to historical decisions...", type: "info" })}>
                    View Decision Log →
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.map((insight) => (
                    <InsightCard key={insight.id} insight={insight} />
                ))}
                <div className="rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-6 text-slate-400 hover:border-emerald-300 hover:bg-emerald-50/30 hover:text-emerald-600 transition-all cursor-pointer" onClick={() => showToast({ title: "New Insight", description: "Select a stencil above to start.", type: "info" })}>
                    <Plus className="h-6 w-6 mb-2" />
                    <span className="text-xs font-bold">Create New Insight</span>
                </div>
            </div>
        </div>
    );
}
