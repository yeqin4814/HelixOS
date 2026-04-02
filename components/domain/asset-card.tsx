"use client"

import { memo } from "react"
import { Badge } from "@/components/ui/badge"
import { ShieldCheck, Clock, Database, Sparkles } from "lucide-react"
import { AssetActions } from "@/components/domain/asset-actions"
import { cn } from "@/lib/utils"
import { AssetDetails } from "@/lib/domain/asset-types"

interface AssetCardProps {
    asset: AssetDetails
    className?: string
}

export const AssetCard = memo(function AssetCard({ asset, className }: AssetCardProps) {
    const getBadgeVariant = (score: number) => {
        if (score >= 90) return "default"
        if (score >= 70) return "secondary"
        return "destructive"
    }

    const isRegulatoryStandard = (standard: string) =>
        standard && typeof standard === 'string' && ['CDISC', 'SDTM', 'ADaM', 'OMOP'].includes(standard.toUpperCase())

    return (
        <div className={cn(
            "group relative rounded-[2rem] border border-border/50 bg-card p-7 shadow-sm transition-all duration-500 hover:shadow-premium hover:-translate-y-1.5 hover:border-discovery/30 flex flex-col h-full overflow-hidden dark:bg-white/[0.02] backdrop-blur-xl min-h-[320px]",
            className
        )}>
            {/* Ambient Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-discovery/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            
            <div className="flex items-start justify-between relative z-10 mb-8">
                <div className="flex items-center gap-5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted/50 border border-border/50 text-discovery shadow-sm group-hover:bg-discovery/10 group-hover:border-discovery/20 transition-all duration-700">
                        <Database className="h-6 w-6" />
                    </div>
                    <div className="space-y-1.5">
                        <h3 className="text-xl text-foreground font-semibold group-hover:text-discovery transition-colors duration-300 line-clamp-1 tracking-tight leading-none text-heading-lab">
                            {asset.title || asset.id || "Unnamed Discovery"}
                        </h3>
                        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground/40 text-data">
                            {asset.domain || "Clinical"} <span className="mx-1 opacity-30">•</span> {asset.owner || "Helix System"}
                        </p>
                    </div>
                </div>
                <div className="flex flex-col items-end gap-3">
                    <Badge variant={getBadgeVariant(asset.trustScore)} className="rounded-full text-[9px] font-bold uppercase tracking-widest h-6 px-4 bg-discovery/10 text-discovery border-discovery/20 shadow-sm text-data">
                        SCORE: {asset.trustScore || 95}
                    </Badge>
                    <span className={cn(
                        "text-[9px] font-bold uppercase tracking-[0.2em] rounded-xl px-2.5 py-1.5 border shadow-sm text-data",
                        (asset.tier || "Gold") === "Gold" ? "bg-amber-500/10 text-amber-600 border-amber-500/20" : 
                        (asset.tier || "Gold") === "Silver" ? "bg-slate-500/10 text-slate-600 border-slate-500/20" :
                        "bg-orange-500/10 text-orange-600 border-orange-500/20"
                    )}>
                        {asset.tier || "Gold"}
                    </span>
                </div>
            </div>

            <div className="flex flex-wrap gap-2.5 relative z-10 mb-8">
                {(asset.standards || []).slice(0, 4).map((std, i) => (
                    <div
                        key={i}
                        className={cn(
                            "flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-[9px] font-bold uppercase tracking-[0.15em] border transition-all duration-300 hover:bg-muted/50 cursor-default text-data",
                            isRegulatoryStandard(std)
                                ? "bg-discovery text-white border-discovery/20 shadow-lg shadow-discovery/15"
                                : "bg-discovery/5 text-discovery dark:text-discovery border-discovery/10"
                        )}
                    >
                        {isRegulatoryStandard(std) && <Sparkles className="h-3 w-3 text-white/70" />}
                        {std || "Helix Standard"}
                    </div>
                ))}
                {(!asset.standards || asset.standards.length === 0) && (
                     <div className="px-3.5 py-1.5 rounded-xl text-[9px] font-bold uppercase tracking-[0.15em] border border-border/40 text-muted-foreground/30 italic">
                        Helix Standard
                    </div>
                )}
            </div>

            <p className="text-sm font-medium text-muted-foreground/70 line-clamp-2 flex-grow leading-relaxed relative z-10 mb-10 tracking-tight">
                {asset.description || "Experimental dataset awaiting technical documentation sync."}
            </p>

            <div className="pt-6 border-t border-border/30 dark:border-white/5 flex items-center justify-between gap-4 text-[11px] relative z-10">
                <div className="flex items-center gap-5 overflow-hidden">
                    <div className="flex items-center gap-2.5 bg-emerald-500/5 px-3 py-1.5 rounded-xl border border-emerald-500/10" title="Security Policy Check">
                        <ShieldCheck className="h-4 w-4 text-emerald-500" />
                        <span className="font-bold uppercase tracking-widest text-[9px] text-emerald-600 text-data">Secure</span>
                    </div>
                    <div className="flex items-center gap-2.5 bg-muted/40 px-3 py-1.5 rounded-xl border border-border/50" title="Data Freshness">
                        <Clock className="h-4 w-4 text-muted-foreground/60" />
                        <span className="font-bold uppercase tracking-widest text-[9px] text-muted-foreground/60 text-data">{asset.freshness || "Daily"}</span>
                    </div>
                </div>

                <AssetActions assetId={asset.id} assetTitle={asset.title} />
            </div>
        </div>
    )
})

