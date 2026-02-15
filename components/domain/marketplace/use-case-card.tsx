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
            className="group relative rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-primary/40 flex flex-col h-full cursor-pointer overflow-hidden"
        >
            {/* Category Header */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2.5">
                    <div className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 border border-border transition-colors group-hover:bg-primary/5 group-hover:border-primary/20",
                        meta?.color
                    )}>
                        <Icon className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="font-bold text-[#1E293B] group-hover:text-primary transition-colors leading-tight">
                            {useCase.title}
                        </h3>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mt-0.5">
                            {useCase.category}
                        </p>
                    </div>
                </div>
                {useCase.isExtracted && (
                    <Badge variant="secondary" className="bg-amber-50 text-amber-700 border-amber-200 text-[9px] uppercase tracking-tighter px-1.5 font-black">
                        Extracted
                    </Badge>
                )}
            </div>

            <p className="text-sm text-muted-foreground line-clamp-2 mb-6 flex-grow leading-relaxed">
                {useCase.description}
            </p>

            {/* Metrics & Meta */}
            <div className="space-y-4 pt-4 border-t border-border/50">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Project Volume</span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <BarChart3 className="h-3 w-3 text-primary" />
                                <span className="text-sm font-bold text-[#1E293B]">{useCase.volume}</span>
                            </div>
                        </div>
                        <div className="w-px h-6 bg-border mx-1" />
                        <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Sources</span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <Database className="h-3 w-3 text-slate-400" />
                                <span className="text-sm font-bold text-[#1E293B]">{useCase.dataSources.length}</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-8 w-8 rounded-full bg-slate-50 flex items-center justify-center transition-transform group-hover:translate-x-1">
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                    </div>
                </div>

                {/* Data Tags */}
                <div className="flex flex-wrap gap-1.5">
                    {useCase.dataSources.slice(0, 3).map((source) => (
                        <span key={source} className="text-[9px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold border border-slate-200">
                            {source}
                        </span>
                    ))}
                    {useCase.dataSources.length > 3 && (
                        <span className="text-[9px] text-muted-foreground font-medium self-center ml-1">
                            +{useCase.dataSources.length - 3} more
                        </span>
                    )}
                </div>
            </div>
        </div>
    )
})
