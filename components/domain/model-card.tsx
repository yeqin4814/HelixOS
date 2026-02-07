"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Hexagon, ShieldAlert, ShieldCheck, GitBranch, Activity } from "lucide-react"
import { cn } from "@/lib/utils"

interface AIModel {
    id: string
    name: string
    version: string
    purpose: string
    riskLevel: "High" | "Medium" | "Low"
    status: "Production" | "Staging" | "Development" | "Retiring"
    driftScore: number
    complianceStatus: "Compliant" | "Review Needed" | "Non-Compliant"
    trainingData: string
}

const getRiskColor = (level: AIModel["riskLevel"]) => {
    switch (level) {
        case "High": return "bg-destructive/10 text-destructive border-destructive/20"
        case "Medium": return "bg-amber-500/10 text-amber-600 border-amber-500/20"
        case "Low": return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
        default: return "bg-muted text-muted-foreground"
    }
}

export function ModelCard({ model }: { model: AIModel }) {
    return (
        <div className="group relative rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md hover:border-primary/50">
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
                        <Hexagon className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="font-heading font-semibold text-card-foreground group-hover:text-primary transition-colors">{model.name}</h3>
                        <p className="text-xs text-muted-foreground">v{model.version} • {model.status}</p>
                    </div>
                </div>
                <Badge variant="outline" className={cn("gap-1.5", getRiskColor(model.riskLevel))}>
                    {model.riskLevel === "High" ? <ShieldAlert className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}
                    {model.riskLevel} Risk
                </Badge>
            </div>

            <p className="text-sm text-muted-foreground mb-4 line-clamp-2 min-h-[40px]">
                {model.purpose}
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                <div className="bg-muted/50 p-2 rounded-md">
                    <span className="text-muted-foreground block mb-1">Drift Score</span>
                    <div className="flex items-center gap-2">
                        <Activity className="h-3 w-3 text-muted-foreground" />
                        <span className={model.driftScore > 5 ? "text-destructive font-semibold" : "text-emerald-600 font-semibold"}>{model.driftScore}%</span>
                    </div>
                </div>
                <div className="bg-muted/50 p-2 rounded-md">
                    <span className="text-muted-foreground block mb-1">Training Data</span>
                    <div className="flex items-center gap-2 truncate">
                        <GitBranch className="h-3 w-3 text-muted-foreground" />
                        <span className="truncate">{model.trainingData}</span>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border">
                <div className="flex items-center gap-1.5">
                    <span className={cn("h-2 w-2 rounded-full", model.complianceStatus === "Compliant" ? "bg-emerald-500" : "bg-amber-500")} />
                    <span className="text-xs font-medium text-muted-foreground">{model.complianceStatus}</span>
                </div>
                <Button variant="ghost" size="sm" className="h-8 text-xs">View Lineage</Button>
            </div>
        </div>
    )
}
