import { memo } from "react"
import { Badge } from "@/components/ui/badge"
import { BarChart3, Database, ChevronRight, MessageSquare } from "lucide-react"
import { UseCaseData, CATEGORY_METADATA } from "@/lib/marketplace/use-case-data"
import { cn } from "@/lib/utils"

interface UseCaseCardProps {
    useCase: UseCaseData
    onClick?: () => void
}

export const UseCaseCard = memo(function UseCaseCard({ useCase, onClick }: UseCaseCardProps) {
    const meta = CATEGORY_METADATA[useCase.category]
    const Icon = meta?.icon || MessageSquare

    return (
        <div
            onClick={onClick}
            className="group relative rounded-3xl border border-border/50 bg-card p-6 shadow-sm transition-all hover:shadow-premium hover:border-primary/40 flex flex-col h-full cursor-pointer overflow-hidden dark:bg-white/[0.02] backdrop-blur-sm"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            
            {/* Category Header */}
            <div className="relative z-10 flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl bg-muted border border-border/50 transition-colors group-hover:bg-primary/10 group-hover:border-primary/20",
                        meta?.color
                    )}>
                        <Icon className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="font-bold text-foreground group-hover:text-primary transition-colors leading-tight">
                            {useCase.title}
                        </h3>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mt-1 opacity-70">
                            {useCase.category}
                        </p>
                    </div>
                </div>
                {useCase.isExtracted && (
                    <Badge variant="secondary" className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[9px] uppercase tracking-widest px-2 font-bold rounded-lg leading-none py-1">
                        Extracted
                    </Badge>
                )}
            </div>

            <p className="relative z-10 text-sm text-muted-foreground/80 line-clamp-2 mb-8 flex-grow leading-relaxed font-medium">
                {useCase.description}
            </p>

            {/* Metrics & Meta */}
            <div className="relative z-10 space-y-5 pt-5 border-t border-border/50">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-5">
                        <div className="flex flex-col">
                            <span className="text-[9px] text-muted-foreground/60 uppercase font-bold tracking-widest">Project Volume</span>
                            <div className="flex items-center gap-1.5 mt-1">
                                <BarChart3 className="h-3 w-3 text-primary" />
                                <span className="text-sm font-black text-foreground">{useCase.volume}</span>
                            </div>
                        </div>
                        <div className="w-px h-8 bg-border/40 mx-1" />
                        <div className="flex flex-col">
                            <span className="text-[9px] text-muted-foreground/60 uppercase font-bold tracking-widest">Sources</span>
                            <div className="flex items-center gap-1.5 mt-1">
                                <Database className="h-3 w-3 text-primary/60" />
                                <span className="text-sm font-black text-foreground">{useCase.dataSources.length}</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-8 w-8 rounded-full bg-muted/50 flex items-center justify-center transition-all group-hover:translate-x-1 group-hover:bg-primary group-hover:text-white border border-border/50">
                        <ChevronRight className="h-4 w-4" />
                    </div>
                </div>

                {/* Data Tags */}
                <div className="flex flex-wrap gap-1.5">
                    {useCase.dataSources.slice(0, 3).map((source) => (
                        <span key={source} className="text-[9px] px-2.5 py-1 rounded-lg bg-muted/50 text-muted-foreground font-bold border border-border/50 uppercase tracking-tighter hover:bg-muted transition-colors">
                            {source}
                        </span>
                    ))}
                    {useCase.dataSources.length > 3 && (
                        <span className="text-[9px] text-muted-foreground/40 font-bold uppercase tracking-widest self-center ml-1">
                            +{useCase.dataSources.length - 3} more
                        </span>
                    )}
                </div>
            </div>
        </div>
    )
})
