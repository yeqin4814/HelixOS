
import React from 'react';
import { Sparkles, LayoutGrid, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { FunctionalZone, Stencil } from "@/lib/insights-data";
import { InsightResult } from "@/lib/insights-results";
import { cn } from "@/lib/utils";
import { ZoneCard } from "./zone-card";
import { StencilCard } from "./stencil-card";
import { InsightCard } from "./insight-card";

export function InsightsHero() {
    return (
        <div className="text-center space-y-6 mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.2em] mb-4 shadow-sm shadow-primary/5">
                <Sparkles className="h-3.5 w-3.5 active:animate-ping" />
                Insights Decision Board
            </div>
            <h1 className="text-4xl font-black text-foreground tracking-tight lg:text-5xl uppercase italic">
                Democratize <span className="text-primary not-italic">RWD Intelligence</span>
            </h1>
            <p className="text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed font-bold italic border-l border-r border-primary/20 px-8">
                Generate actionable business logic through pre-validated stencils.
                Bridging the gap between raw data and commercial outcomes.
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
                        className={cn(
                            "transition-all rounded-xl cursor-pointer relative overflow-hidden",
                            activeZone === zone.name
                                ? "ring-2 ring-primary shadow-xl shadow-primary/10 transform scale-[1.02] z-10"
                                : "opacity-60 hover:opacity-100 border border-transparent"
                        )}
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
                <Button variant="link" className="text-primary font-black text-[10px] uppercase tracking-widest p-0 h-auto" onClick={() => showToast({ title: "Decision Log", description: "Navigating to historical decisions...", type: "info" })}>
                    Access Decision Vault →
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.map((insight) => (
                    <InsightCard key={insight.id} insight={insight} />
                ))}
                <div className="rounded-xl border-2 border-dashed border-border bg-card/30 flex flex-col items-center justify-center p-8 text-muted-foreground hover:border-primary/50 hover:bg-primary/5 hover:text-primary transition-all cursor-pointer group shadow-inner" onClick={() => showToast({ title: "New Insight", description: "Select a stencil above to start.", type: "info" })}>
                    <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center mb-3 group-hover:bg-primary/10 group-hover:scale-110 transition-all">
                        <Plus className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest">Invoke New Logic</span>
                </div>
            </div>
        </div>
    );
}
