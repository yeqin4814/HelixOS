import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowRight, Box, ShieldCheck, Layers, Package, ExternalLink } from "lucide-react"
import { DataProduct } from "@/lib/types/marketplace"
import { AccessStatusBadge } from "@/components/domain/access-status-badge"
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
            case "Platinum": return "from-purple-500/10 to-indigo-500/10 text-purple-600 border-purple-200/50"
            case "Gold": return "from-amber-500/10 to-orange-500/10 text-amber-600 border-amber-200/50"
            case "Silver": return "from-slate-500/10 to-slate-600/10 text-slate-600 border-slate-200/50"
            default: return "from-blue-500/10 to-cyan-500/10 text-blue-600 border-blue-200/50"
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className="group relative flex flex-col rounded-2xl glass p-0 transition-all hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1 overflow-hidden"
            data-testid={`product-card-${product.id}`}
        >
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

            {/* Header / Banner */}
            <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                        <div className={cn(
                            "h-12 w-12 flex items-center justify-center rounded-xl bg-gradient-to-br border shadow-sm transition-transform group-hover:rotate-6",
                            getTierColor(product.tier)
                        )}>
                            <Package className="h-6 w-6" />
                        </div>
                        <div>
                            <h3 className="font-heading font-bold text-xl text-foreground tracking-tight group-hover:text-primary transition-colors">
                                {product.title}
                            </h3>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/80">
                                    {product.domain}
                                </span>
                                <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                                <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
                                    {product.tier}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-6 h-10 italic">
                    "{product.description}"
                </p>

                {/* Source Indicators */}
                <div className="flex items-center gap-2 mb-6">
                    <div className="flex -space-x-2">
                        {["SF", "AZ", "GCP"].map((s, i) => (
                            <div key={i} className="h-7 w-7 rounded-lg glass flex items-center justify-center text-[9px] font-bold text-foreground border shadow-sm">
                                {s}
                            </div>
                        ))}
                    </div>
                    <span className="text-[10px] font-medium text-muted-foreground ml-2">
                        + {product.sourceCount} secure protocols
                    </span>
                </div>

                {/* Tags / Use Cases */}
                <div className="flex flex-wrap gap-1.5">
                    {product.useCases.slice(0, 3).map((tag, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-full bg-primary/5 text-primary text-[10px] font-bold border border-primary/10 tracking-tight">
                            {tag}
                        </span>
                    ))}
                </div>
            </div>

            {/* Footer / Stats */}
            <div className="mt-auto border-t border-border/50 bg-muted/20 backdrop-blur-sm p-4 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Layers className="h-4 w-4 opacity-50" />
                    <span className="text-[11px] font-medium uppercase tracking-wider">{product.sourceCount} Sources Attached</span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                    {showAccessActions ? (
                        <AccessStatusBadge
                            status={product.accessStatus}
                            onRequestAccess={() => onRequestAccess?.(product)}
                        />
                    ) : (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-primary hover:text-primary hover:bg-primary/5 font-bold gap-2 rounded-full"
                            onClick={(e) => {
                                e.stopPropagation()
                                onRequestAccess?.(product)
                            }}
                        >
                            Explore <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                    )}
                </div>
            </div>
        </motion.div>
    )
}
