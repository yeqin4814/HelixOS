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
        if (score >= 90) return "default" // or success if customized
        if (score >= 70) return "secondary"
        return "destructive"
    }

    const isRegulatoryStandard = (standard: string) =>
        ['CDISC', 'SDTM', 'ADaM', 'OMOP'].includes(standard.toUpperCase())

    return (
        <>
            <div className="group relative rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md hover:border-primary/50 flex flex-col h-full overflow-hidden">
                <div className="flex items-start justify-between relative z-10">
                    <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Database className="h-4 w-4" />
                        </span>
                        <div>
                            <h3 className="font-semibold text-card-foreground group-hover:text-primary transition-colors line-clamp-1">{asset.title}</h3>
                            <p className="text-xs text-muted-foreground">{asset.domain} • {asset.owner}</p>
                        </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                        <Badge variant={getBadgeVariant(asset.trustScore)} className="rounded-full text-[10px] h-5 px-2">
                            DTI: {asset.trustScore}
                        </Badge>
                        <span className="text-[9px] font-bold uppercase tracking-tighter text-muted-foreground border border-border rounded-md px-1.5 py-0.5 bg-background shadow-sm">
                            {asset.tier}
                        </span>
                    </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 relative z-10">
                    {asset.standards?.map((std, i) => (
                        <div
                            key={i}
                            className={cn(
                                "flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest shadow-sm",
                                isRegulatoryStandard(std)
                                    ? "bg-primary text-primary-foreground border-primary/20"
                                    : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                            )}
                        >
                            {isRegulatoryStandard(std) && <Sparkles className="h-2 w-2 text-blue-400" />}
                            {std}
                        </div>
                    ))}
                </div>

                <p className="mt-4 text-xs text-muted-foreground line-clamp-2 flex-grow leading-relaxed relative z-10">
                    {asset.description}
                </p>

                <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between gap-2 text-[10px] text-muted-foreground whitespace-nowrap relative z-10">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="flex items-center gap-1" title="Security Policy Check">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                            <span className="hidden sm:inline">Cleared</span>
                        </div>
                        <div className="flex items-center gap-1" title="Data Freshness">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{asset.freshness}</span>
                        </div>
                    </div>

                    {/* Extracted to AssetActions for OCP/SRP */}
                    <AssetActions assetId={asset.id} assetTitle={asset.title} />
                </div>
            </div>
        </>
    )
})
