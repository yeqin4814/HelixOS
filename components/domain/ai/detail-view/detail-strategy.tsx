"use client"

import { Layers, Target, Network, ExternalLink } from "lucide-react"
import { AIModel } from "../../model-card"

export function ModelDetailStrategy({ model }: { model: AIModel }) {
    return (
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-6">
            <div className="grid grid-cols-2 gap-8">
                <div className="space-y-4">
                    <h3 className="font-heading font-black text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                        <Layers className="h-4 w-4 text-primary" /> ML Methodology
                    </h3>
                    <div className="p-4 rounded-xl bg-muted/20 border border-border/50">
                        <span className="font-bold text-lg text-foreground tracking-tight">{model.methodology || "Proprietary Architecture"}</span>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed italic">The core algorithmic approach used to achieve the declared objective.</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="font-heading font-black text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                        <Target className="h-4 w-4 text-indigo-500" /> Strategic Objective
                    </h3>
                    <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                        <span className="font-bold text-lg text-indigo-600 tracking-tight">{model.objective || "Generic Prediction"}</span>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed italic">The primary business or clinical outcome this model aims to fulfill.</p>
                    </div>
                </div>
            </div>

            {/* Applications */}
            <div className="space-y-4 pt-4 border-t border-dashed">
                <h3 className="font-heading font-black text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Network className="h-4 w-4 text-emerald-500" /> Embedded Applications
                </h3>
                <div className="flex flex-wrap gap-2">
                    {model.applications?.map((app, i) => (
                        <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-background border shadow-sm group hover:border-primary/50 transition-colors">
                            <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary" />
                            <span className="text-[11px] font-bold text-foreground">{app}</span>
                        </div>
                    )) || <span className="text-xs text-muted-foreground">No applications currently documented.</span>}
                </div>
            </div>
        </div>
    )
}
