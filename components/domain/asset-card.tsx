import { memo } from "react"
import { Badge } from "@/components/ui/badge"
import { ShieldCheck, Clock, Database, Sparkles } from "lucide-react"
import { AssetActions } from "@/components/domain/asset-actions"
import { cn } from "@/lib/utils"

interface AssetCardProps {
    id: string
    title: string
    domain: string
    type: string
    description: string
    trustScore: number
    freshness: string
    owner: string
    tier: "Gold" | "Silver" | "Bronze"
    standards?: string[]
}

export const AssetCard = memo(function AssetCard({ asset }: { asset: AssetCardProps }) {
    const getBadgeVariant = (score: number) => {
        if (score >= 90) return "default"
        if (score >= 70) return "secondary"
        return "destructive"
    }

    const isRegulatoryStandard = (standard: string) =>
        ['CDISC', 'SDTM', 'ADaM', 'OMOP'].includes(standard.toUpperCase())

    return (
        <div className="group relative rounded-3xl border border-border/50 bg-card p-6 shadow-sm transition-all hover:shadow-premium hover:-translate-y-1 hover:border-primary/40 dark:border-white/5 flex flex-col h-full overflow-hidden dark:bg-white/[0.02] backdrop-blur-sm">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <div className="flex items-start justify-between relative z-10 mb-6">
                <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted border border-border/50 text-primary shadow-sm group-hover:bg-primary/10 group-hover:border-primary/20 transition-all duration-500">
                        <Database className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors line-clamp-1 tracking-tight leading-none">
                            {asset.title}
                        </h3>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">
                            {asset.domain} <span className="mx-1">•</span> {asset.owner}
                        </p>
                    </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                    <Badge variant={getBadgeVariant(asset.trustScore)} className="rounded-full text-[9px] font-bold uppercase tracking-widest h-5 px-3 bg-primary/10 text-primary border-primary/20">
                        SCORE: {asset.trustScore}
                    </Badge>
                    <span className={cn(
                        "text-[8px] font-bold uppercase tracking-[0.2em] rounded-lg px-2 py-1 border shadow-sm",
                        asset.tier === "Gold" ? "bg-amber-500/10 text-amber-600 border-amber-500/20" : 
                        asset.tier === "Silver" ? "bg-slate-500/10 text-slate-600 border-slate-500/20" :
                        "bg-orange-500/10 text-orange-600 border-orange-500/20"
                    )}>
                        {asset.tier} TIER
                    </span>
                </div>
            </div>

            <div className="flex flex-wrap gap-2 relative z-10 mb-6">
                {asset.standards?.map((std, i) => (
                    <div
                        key={i}
                        className={cn(
                            "flex items-center gap-1.5 px-3 py-1 rounded-xl text-[8px] font-bold uppercase tracking-[0.15em] border transition-all hover:bg-muted cursor-default",
                            isRegulatoryStandard(std)
                                ? "bg-primary text-primary-foreground border-primary/20 shadow-lg shadow-primary/10"
                                : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                        )}
                    >
                        {isRegulatoryStandard(std) && <Sparkles className="h-2.5 w-2.5 text-blue-300" />}
                        {std}
                    </div>
                ))}
            </div>

            <p className="text-xs font-medium text-muted-foreground/80 line-clamp-2 flex-grow leading-relaxed relative z-10 mb-8 tracking-tight">
                {asset.description}
            </p>

            <div className="pt-4 border-t border-border/40 dark:border-white/5 flex items-center justify-between gap-3 text-[10px] relative z-10">
                <div className="flex items-center gap-4 overflow-hidden">
                    <div className="flex items-center gap-2 bg-emerald-500/5 px-2 py-1 rounded-lg border border-emerald-500/10" title="Security Policy Check">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                        <span className="font-bold uppercase tracking-widest text-[8px] text-emerald-600">Secure</span>
                    </div>
                    <div className="flex items-center gap-2 bg-muted/30 px-2 py-1 rounded-lg border border-border/50" title="Data Freshness">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground/60" />
                        <span className="font-bold uppercase tracking-widest text-[8px] text-muted-foreground/60">{asset.freshness}</span>
                    </div>
                </div>

                <AssetActions assetId={asset.id} assetTitle={asset.title} />
            </div>
        </div>
    )
})
