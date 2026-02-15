import { memo } from "react"
import { Badge } from "@/components/ui/badge"
import { ShieldCheck, Clock, Database } from "lucide-react"
import { AssetActions } from "@/components/domain/asset-actions"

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
}

export const AssetCard = memo(function AssetCard({ asset }: { asset: AssetCardProps }) {
    const getBadgeVariant = (score: number) => {
        if (score >= 90) return "default" // or success if customized
        if (score >= 70) return "secondary"
        return "destructive"
    }

    return (
        <>
            <div className="group relative rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md hover:border-primary/50 flex flex-col h-full">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Database className="h-4 w-4" />
                        </span>
                        <div>
                            <h3 className="font-semibold text-card-foreground group-hover:text-primary transition-colors">{asset.title}</h3>
                            <p className="text-xs text-muted-foreground">{asset.domain} • {asset.owner}</p>
                        </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                        <Badge variant={getBadgeVariant(asset.trustScore)} className="rounded-full">
                            DTI: {asset.trustScore}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground border border-border rounded-md px-1.5 py-0.5 bg-background">
                            {asset.tier}
                        </span>
                    </div>
                </div>

                <p className="mt-3 text-sm text-muted-foreground line-clamp-2 flex-grow">
                    {asset.description}
                </p>

                <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between gap-2 text-xs text-muted-foreground whitespace-nowrap">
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
