"use client"

import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Hexagon, ShieldAlert, ShieldCheck, GitBranch, Activity, Zap, Cpu, Loader2, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

interface AssetUsage {
    id: string
    name: string
    type: "Source" | "Feature" | "Output"
    status: "Active" | "Idle" | "Stale"
    lastAccessed: string
}

export interface AIModel {
    id: string
    name: string
    version: string
    purpose: string
    riskLevel: "High" | "Medium" | "Low"
    status: "Production" | "Staging" | "Development" | "Retiring"
    driftScore: number
    complianceStatus: "Compliant" | "Review Needed" | "Non-Compliant"
    trainingData: string
    liveAssets?: AssetUsage[]
    standards?: string[]
    // FAIR Metadata
    methodology?: string
    team?: {
        internal: string[]
        external?: string[]
    }
    objective?: string
    applications?: string[]
    datasets?: string[]
}

interface ModelCardProps {
    model: AIModel
    showObservability?: boolean
    onVerifyCompliance?: (model: AIModel) => void
    onClick?: (model: AIModel) => void
    isVerifying?: boolean
}

const getRiskColor = (level: AIModel["riskLevel"]) => {
    switch (level) {
        case "High": return "bg-destructive/10 text-destructive border-destructive/20"
        case "Medium": return "bg-amber-500/10 text-amber-600 border-amber-500/20"
        case "Low": return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
        default: return "bg-muted text-muted-foreground"
    }
}

export function ModelCard({ model, showObservability = false, onVerifyCompliance, onClick, isVerifying = false, index = 0 }: ModelCardProps & { index?: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            onClick={() => onClick?.(model)}
            className="group relative rounded-xl glass p-5 transition-all hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 overflow-hidden cursor-pointer"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 shadow-sm transition-transform group-hover:rotate-12">
                        <Cpu className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="font-heading font-bold text-base text-foreground tracking-tight group-hover:text-primary transition-colors line-clamp-1">
                            {model.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60">
                                {model.id} • v{model.version}
                            </span>
                            {model.standards && model.standards.length > 0 && (
                                <div className="flex gap-1 ml-1">
                                    {model.standards.map((s, idx) => (
                                        <span key={idx} className={cn(
                                            "flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter",
                                            ["CDISC", "SDTM", "ADaM"].includes(s)
                                                ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                                                : "bg-indigo-500/10 text-indigo-600 border border-indigo-500/20"
                                        )}>
                                            {["CDISC", "SDTM", "ADaM"].includes(s) && <Sparkles className="h-2 w-2" />}
                                            {s}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <Badge variant="outline" className={cn("gap-1 h-5 rounded-md font-bold px-1.5", getRiskColor(model.riskLevel))}>
                    {model.riskLevel === "High" ? <ShieldAlert className="h-2.5 w-2.5" /> : <ShieldCheck className="h-2.5 w-2.5" />}
                    <span className="text-[9px] uppercase tracking-wider">{model.riskLevel}</span>
                </Badge>
            </div>

            <p className="text-xs text-muted-foreground mb-4 line-clamp-2 min-h-[32px] leading-relaxed">
                {model.purpose}
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                <div className="bg-muted/30 p-2.5 rounded-lg border border-border/50 backdrop-blur-sm group/metric">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60 block mb-1">Drift</span>
                    <div className="flex items-center gap-2">
                        <Activity className={cn("h-3.5 w-3.5", model.driftScore > 5 ? "text-destructive" : "text-emerald-500")} />
                        <span className={cn("text-base font-bold", model.driftScore > 5 ? "text-destructive" : "text-emerald-500")}>
                            {model.driftScore}%
                        </span>
                    </div>
                </div>
                <div className="bg-muted/30 p-2.5 rounded-lg border border-border/50 backdrop-blur-sm">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60 block mb-1">Status</span>
                    <div className="flex items-center gap-1.5">
                        <span className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            model.status === "Production" ? "bg-emerald-500" : "bg-blue-500"
                        )} />
                        <span className="font-bold text-foreground text-[10px] uppercase">{model.status}</span>
                    </div>
                </div>
            </div>

            {/* Live Observability Section */}
            {showObservability && model.liveAssets && (
                <div className="mb-4 border-t border-dashed border-border/50 pt-3 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-indigo-500 flex items-center gap-1.5">
                            <span className="relative flex h-1.5 w-1.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-500"></span>
                            </span>
                            Live Traffic
                        </span>
                    </div>
                    <div className="space-y-1">
                        {model.liveAssets.map((asset) => (
                            <div key={asset.id} className="flex items-center justify-between p-2 rounded-lg bg-indigo-500/[0.03] border border-indigo-500/5 transition-colors">
                                <div className="flex items-center gap-2">
                                    <div className={cn(
                                        "h-1.5 w-1.5 rounded-full",
                                        asset.status === "Active" ? "bg-emerald-500" : "bg-slate-400"
                                    )} />
                                    <span className="text-[10px] font-bold text-foreground/80 truncate max-w-[120px]">{asset.name}</span>
                                </div>
                                <span className="px-1 py-0.5 rounded bg-background border border-border text-[8px] font-bold text-muted-foreground/70 uppercase tracking-tighter">{asset.type}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-border/50">
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-background border shadow-sm">
                    <span className={cn("h-1.5 w-1.5 rounded-full", model.complianceStatus === "Compliant" ? "bg-emerald-500" : "bg-amber-500")} />
                    <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/80">{model.complianceStatus}</span>
                </div>
                <div className="flex gap-1.5">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-[10px] font-bold uppercase tracking-widest px-3 rounded-lg border border-transparent hover:border-primary/20 hover:bg-primary/5 text-primary disabled:opacity-50"
                        onClick={(e) => {
                            e.stopPropagation()
                            onVerifyCompliance?.(model)
                        }}
                        disabled={isVerifying}
                    >
                        {isVerifying ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                            "Review"
                        )}
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-7 px-3 rounded-lg text-[10px] font-bold uppercase tracking-widest shadow-sm"
                        disabled={isVerifying}
                        onClick={(e) => e.stopPropagation()}
                    >
                        Matrix
                    </Button>
                </div>
            </div>
        </motion.div>
    )
}
