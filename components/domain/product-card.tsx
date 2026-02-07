import { Badge } from "@/components/ui/badge"
import { Package, CheckCircle2, Layers, ArrowRight } from "lucide-react"

interface ProductCardProps {
    id: string
    title: string
    domain: string
    description: string
    tier: "Platinum" | "Gold" | "Silver" | "Bronze"
    useCases: string[]
    sourceCount: number
    certified: boolean
}

export function ProductCard({ product }: { product: ProductCardProps }) {
    const getTierColor = (tier: string) => {
        switch (tier) {
            case "Platinum": return "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800"
            case "Gold": return "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800"
            case "Silver": return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
            default: return "bg-slate-50 text-slate-600 border-slate-100 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800"
        }
    }

    return (
        <div className="group flex flex-col rounded-xl border border-border bg-card p-0 shadow-sm transition-all hover:shadow-md hover:border-primary/50 overflow-hidden">
            {/* Header / Banner */}
            <div className="p-5 pb-4">
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 flex items-center justify-center rounded-lg ${getTierColor(product.tier)}`}>
                            <Package className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-heading font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
                                {product.title}
                            </h3>
                            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                                {product.domain} • {product.tier} Product
                            </p>
                        </div>
                    </div>
                </div>

                <p className="text-sm text-muted-foreground line-clamp-2 mb-4 h-10">
                    {product.description}
                </p>

                {/* Tags / Use Cases */}
                <div className="flex flex-wrap gap-2 mb-2">
                    {product.useCases.map((tag, i) => (
                        <span key={i} className="px-2 py-1 rounded-md bg-secondary text-secondary-foreground text-[10px] font-medium border border-border">
                            {tag}
                        </span>
                    ))}
                </div>
            </div>

            {/* Footer / Stats */}
            <div className="mt-auto border-t border-border bg-muted/30 p-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-4 text-muted-foreground">
                    <div className="flex items-center gap-1.5" title="Composite Sources">
                        <Layers className="h-3.5 w-3.5" />
                        <span>{product.sourceCount} Sources</span>
                    </div>
                    {product.certified && (
                        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-500">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span className="font-medium">Certified</span>
                        </div>
                    )}
                </div>
                <button className="text-primary font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    Details <ArrowRight className="h-3 w-3" />
                </button>
            </div>
        </div>
    )
}
