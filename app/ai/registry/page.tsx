import React from 'react';
import { ModelRegistry } from '@/components/domain/ai/model-registry';
import { BrainCircuit, Info } from 'lucide-react';

export default function AIRegistryPage() {
    return (
        <div className="min-h-screen bg-background p-8 lg:p-12">
            <div className="max-w-7xl mx-auto space-y-12">
                {/* Strategic Header */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-primary">
                            <BrainCircuit className="h-6 w-6" />
                            <span className="text-sm font-bold uppercase tracking-widest italic">Helix Intelligence Engine</span>
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-heading font-bold tracking-tight">AI Model Registry</h1>
                        <p className="text-xl text-muted-foreground max-w-2xl">
                            Decentralized performance benchmarking and autonomous agentic routing for enterprise RWD workloads.
                        </p>
                    </div>

                    <div className="flex items-center gap-4 border-l border-border pl-6">
                        <div className="text-center group cursor-help">
                            <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1 group-hover:text-primary transition-colors">Active Models</p>
                            <p className="text-3xl font-bold font-variant-numeric-tabular-nums">12</p>
                        </div>
                        <div className="h-8 w-px bg-border" />
                        <div className="text-center group cursor-help">
                            <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1 group-hover:text-primary transition-colors">Avg Accuracy</p>
                            <p className="text-3xl font-bold font-variant-numeric-tabular-nums text-emerald-500">92%</p>
                        </div>
                    </div>
                </div>

                {/* Primary Content Area */}
                <div className="relative">
                    <div className="absolute inset-0 bg-grid-white/[0.02] -z-10" />
                    <ModelRegistry />
                </div>

                {/* Footer / Context */}
                <div className="flex items-start gap-4 p-6 rounded-3xl bg-muted/30 border border-border mt-12">
                    <Info className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div className="space-y-1">
                        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Governance Context</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            Routing decisions are audited by [Guardian Shield] and constrained by [ProcurementPolicy] rules.
                            Models marked as "Alpha" are restricted to non-clinical data cohorts.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
