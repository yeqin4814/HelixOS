"use client"

import { Database, FileText, Badge } from "lucide-react"
import { Badge as UIByBadge } from "@/components/ui/badge"
import { AIModel } from "../../model-card"

export function ModelDetailData({ model }: { model: AIModel }) {
    return (
        <div className="space-y-6">
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-6">
                <h3 className="font-heading font-black text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Database className="h-4 w-4 text-amber-500" /> Referenced Data Assets
                </h3>
                <div className="grid grid-cols-1 gap-3">
                    {model.datasets?.map((ds, i) => (
                        <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-amber-500/[0.03] border border-amber-500/10 hover:bg-amber-500/[0.05] transition-colors cursor-pointer group">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600 border border-amber-200 shadow-sm">
                                    <Database className="h-4 w-4" />
                                </div>
                                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{ds}</span>
                            </div>
                            <UIByBadge variant="outline" className="text-[9px] uppercase tracking-widest font-black text-muted-foreground/60 border-amber-500/20">Marketplace Asset</UIByBadge>
                        </div>
                    )) || <p className="text-sm text-muted-foreground">No explicit dataset linked to this model's FAIR registry yet.</p>}
                </div>
            </div>

            <div className="bg-muted/30 border border-border rounded-2xl p-6 space-y-4">
                <h3 className="font-heading font-black text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <FileText className="h-4 w-4" /> Training Metadata
                </h3>
                <div className="space-y-3">
                    <div>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">Original Training Data</span>
                        <p className="text-xs font-medium text-foreground mt-1">{model.trainingData}</p>
                    </div>
                    {model.standards && model.standards.length > 0 && (
                        <div>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Technical Standards</span>
                            <div className="flex flex-wrap gap-1.5">
                                {model.standards.map((s, i) => (
                                    <UIByBadge key={i} variant="secondary" className="text-[9px] px-2 py-0.5 rounded-lg border-primary/20">{s}</UIByBadge>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
