"use client"

import { Badge } from "@/components/ui/badge"
import { Cpu, Activity, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"
import { AIModel } from "../../model-card"

export function ModelDetailHeader({ model }: { model: AIModel }) {
    return (
        <div className="flex items-start justify-between bg-card border border-border rounded-2xl p-6 shadow-sm">
            <div className="flex gap-5">
                <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner border border-primary/5">
                    <Cpu className="h-7 w-7" />
                </div>
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-3xl font-heading font-black tracking-tight text-foreground">{model.name}</h2>
                        <Badge variant="outline" className="h-5 px-1.5 font-bold uppercase tracking-widest text-[8px] bg-muted/50">v{model.version}</Badge>
                    </div>
                    <p className="text-muted-foreground mt-1 text-sm leading-relaxed max-w-2xl">{model.purpose}</p>
                    <div className="flex items-center gap-4 mt-4">
                        <div className="flex items-center gap-1.5 bg-background border px-2 py-1 rounded-lg">
                            <span className={cn(
                                "h-1.5 w-1.5 rounded-full",
                                model.status === "Production" ? "bg-emerald-500" : "bg-blue-500"
                            )}></span>
                            <span className="text-[10px] font-bold uppercase tracking-wider">{model.status}</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-background border px-2 py-1 rounded-lg">
                            <Activity className={cn("h-3 w-3", model.driftScore > 5 ? "text-destructive" : "text-indigo-500")} />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Drift: {model.driftScore}%</span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="flex flex-col items-end gap-3 shrink-0">
                <Badge variant="outline" className={cn(
                    "gap-1.5 px-3 py-1.5 rounded-xl font-bold border",
                    model.complianceStatus === "Compliant"
                        ? "border-emerald-500 text-emerald-600 bg-emerald-50"
                        : "border-amber-500 text-amber-600 bg-amber-50"
                )}>
                    <ShieldCheck className="h-4 w-4" />
                    {model.complianceStatus}
                </Badge>
            </div>
        </div>
    )
}
