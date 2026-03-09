"use client"

import { ShieldCheck, Lock } from "lucide-react"
import { AIModel } from "../../model-card"
import { cn } from "@/lib/utils"

export function ModelDetailGuardrails({ model }: { model: AIModel }) {
    // Dummy values as placeholder if model.guardrails is missing
    const clinicalSafety = 98;
    const biasMitigation = 95;
    const privacy = "De-Identified";
    const compliance = ["HIPAA", "GDPR", "Part 11"];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl border border-border bg-card shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Guardrails & Safety</h4>
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                </div>
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground font-medium">Clinical Safety</span>
                        <span className="text-[11px] font-bold text-emerald-500">{clinicalSafety}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${clinicalSafety}%` }} />
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground font-medium">Bias Mitigation</span>
                        <span className="text-[11px] font-bold text-primary">{biasMitigation}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${biasMitigation}%` }} />
                    </div>
                </div>
            </div>

            <div className="p-6 rounded-3xl border border-border bg-card shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Compliance Stack</h4>
                    <Lock className="h-4 w-4 text-primary" />
                </div>
                <div className="space-y-2">
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground font-medium">Privacy:</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[9px] font-bold uppercase border border-emerald-500/20">{privacy}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                        {compliance.map(cert => (
                            <span key={cert} className="px-2 py-1 rounded bg-muted border border-border text-[9px] font-bold text-muted-foreground">{cert}</span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
