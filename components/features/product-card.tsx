import { motion } from "framer-motion"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { ArrowRight, Box, ShieldCheck, Layers, Package, ExternalLink } from "lucide-react"
import { DataProduct } from "@/lib/types/marketplace"
import { AccessStatusBadge } from "@/components/features/access-status-badge"
import { cn } from "@/lib/utils"

interface ProductCardProps {
    product: DataProduct
    onRequestAccess?: (product: DataProduct) => void
    showAccessActions?: boolean
    index?: number
}

export function ProductCard({ product, onRequestAccess, showAccessActions = false, index = 0 }: ProductCardProps) {
    const getTierColor = (tier: string) => {
        switch (tier) {
            case "Platinum": return "from-purple-500/20 to-indigo-500/20 text-purple-400 border-purple-500/30"
            case "Gold": return "from-amber-500/20 to-orange-500/20 text-amber-400 border-warning/30"
            case "Silver": return "from-slate-400/20 to-slate-500/20 text-slate-400 border-slate-500/30"
            default: return "from-blue-500/20 to-cyan-500/20 text-blue-400 border-blue-500/30"
        }
    }

    const lastUpdatedLabel = (() => {
        if (!product.lastUpdated) return "Recently updated"

        const parsedDate = new Date(product.lastUpdated)
        if (Number.isNaN(parsedDate.getTime())) return "Recently updated"

        return `Updated ${new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(parsedDate)}`
    })()

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.05 }}
            className="group relative flex flex-col rounded-[32px] border border-border/50 dark:border-white/5 p-0 transition-all hover:shadow-premium hover:-translate-y-2 overflow-hidden bg-card dark:bg-white/[0.02] backdrop-blur-sm"
            data-testid={`product-card-${product.id}`}
        >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none duration-500" />
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 blur-[80px] rounded-full group-hover:bg-primary/20 transition-all duration-700 -z-10" />

            {/* Header / Banner */}
            <div className="p-8 relative z-10">
                <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-5">
                        <div className={cn(
                            "h-14 w-14 flex items-center justify-center rounded-2xl bg-gradient-to-br border shadow-premium transition-transform duration-500 group-hover:scale-110",
                            getTierColor(product.tier)
                        )}>
                            <Package className="h-7 w-7" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-bold text-xl text-foreground tracking-tight group-hover:text-primary transition-colors duration-300">
                                {product.title}
                            </h3>
                            <div className="flex items-center gap-2">
                                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">
                                    {product.domain}
                                </span>
                                <div className="h-1 w-1 rounded-full bg-border/50" />
                                <Badge variant="outline" className="text-[8px] font-bold uppercase tracking-widest px-2 py-0 border-primary/20 text-primary bg-primary/5">
                                    {product.tier}
                                </Badge>
                            </div>
                        </div>
                    </div>
                </div>

                <p className="text-sm text-muted-foreground/80 font-medium leading-relaxed mb-8 h-10 line-clamp-2 tracking-tight group-hover:text-foreground transition-colors">
                    {product.description}
                </p>

                {/* Source Indicators */}
                <div className="flex items-center gap-3 mb-8">
                    <div className="flex -space-x-3">
                        {["SF", "AZ", "GCP"].map((s, i) => (
                            <div key={i} className="h-8 w-8 rounded-xl bg-muted/80 flex items-center justify-center text-[10px] font-bold text-foreground border border-border/50 dark:border-white/10 shadow-premium transition-transform hover:scale-110 hover:z-10 translate-x-0">
                                {s}
                            </div>
                        ))}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40 ml-2">
                        + {product.sourceCount} protocols
                    </span>
                </div>

                {/* Tags / Use Cases */}
                <div className="flex flex-wrap gap-2">
                    {product.useCases.slice(0, 3).map((tag, i) => (
                        <span key={i} className="px-3 py-1.5 rounded-xl bg-muted/50 text-muted-foreground/60 text-[9px] font-bold uppercase tracking-widest border border-border/50 dark:border-white/5 hover:border-primary/30 hover:text-primary transition-all cursor-default">
                            {tag}
                        </span>
                    ))}
                </div>
            </div>

            {/* Footer / Stats */}
            <div className="mt-auto border-t border-border/40 dark:border-white/5 bg-muted/30 backdrop-blur-md p-6 flex items-center justify-between group-hover:bg-primary/5 transition-colors duration-500">
                <div className="flex items-center gap-2 text-muted-foreground/50">
                    <div className="h-8 w-8 rounded-lg bg-card flex items-center justify-center border border-border/50 dark:border-white/5 shadow-premium">
                        <Layers className="h-4 w-4" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest">{lastUpdatedLabel}</span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                    {showAccessActions ? (
                        <div className="scale-90 origin-right">
                            <AccessStatusBadge
                                status={product.accessStatus}
                                onRequestAccess={() => onRequestAccess?.(product)}
                            />
                        </div>
                    ) : (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-10 px-6 rounded-xl font-bold uppercase tracking-widest text-[10px] text-primary hover:text-white hover:bg-primary shadow-premium transition-all active:scale-95 group/btn"
                            onClick={(e) => {
                                e.stopPropagation()
                                onRequestAccess?.(product)
                            }}
                        >
                            Explore <ArrowRight className="h-3.5 w-3.5 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                        </Button>
                    )}
                </div>
            </div>
        </motion.div>
    )
}
