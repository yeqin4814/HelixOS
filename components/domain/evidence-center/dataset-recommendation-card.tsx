"use client"

import { memo } from "react"
import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { 
    ShieldCheck, 
    Database, 
    Sparkles, 
    CheckCircle2, 
    AlertCircle, 
    ArrowRight,
    TrendingUp
} from "lucide-react"
import { cn } from "@/lib/utils"
import { DatasetRecommendation } from "@/lib/evidence-center/types"
import { Button } from "@/components/ui/button"

interface Props {
    recommendation: DatasetRecommendation;
    onSelect: (id: string) => void;
    isSelected?: boolean;
}

export const DatasetRecommendationCard = memo(function DatasetRecommendationCard({ 
    recommendation, 
    onSelect,
    isSelected 
}: Props) {
    const { asset, matchScore, matchReason, overlapVariables, missingVariables, scientificRationale } = recommendation;

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                "group relative rounded-3xl border p-6 transition-all h-full flex flex-col overflow-hidden backdrop-blur-sm",
                isSelected 
                    ? "border-primary bg-primary/5 shadow-premium" 
                    : "border-border/50 bg-card hover:border-primary/40 dark:bg-white/[0.02]"
            )}
        >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            
            {/* Header: Score & Tier */}
            <div className="flex items-start justify-between mb-6 relative z-10">
                <div className="flex items-center gap-4">
                    <div className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-2xl bg-muted border border-border/50 shadow-sm transition-all duration-500",
                        isSelected ? "bg-primary text-primary-foreground border-primary/20" : "text-primary group-hover:bg-primary/10"
                    )}>
                        <TrendingUp className="h-5 w-5" />
                    </div>
                </div>
                <div className="flex flex-col items-end gap-2 text-right">
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Scientific Match</span>
                        <span className="text-2xl font-black text-primary tabular-nums">{matchScore}%</span>
                    </div>
                    <span className={cn(
                        "text-[8px] font-bold uppercase tracking-[0.2em] rounded-lg px-2 py-1 border shadow-sm",
                        asset.tier === "Gold" ? "bg-amber-500/10 text-amber-600 border-amber-500/20" : 
                        asset.tier === "Silver" ? "bg-slate-500/10 text-slate-600 border-slate-500/20" :
                        "bg-orange-500/10 text-orange-600 border-orange-500/20"
                    )}>
                        {asset.tier}
                    </span>
                </div>
            </div>

            {/* Content: Title & Description */}
            <div className="space-y-1 mb-4 relative z-10">
                <h3 className={cn(
                    "font-bold text-lg text-foreground transition-colors tracking-tight leading-none",
                    isSelected ? "text-primary" : "group-hover:text-primary"
                )}>
                    {asset.title}
                </h3>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">
                    {asset.domain} <span className="mx-1">•</span> {asset.owner}
                </p>
                <p className="mt-4 text-xs font-medium text-muted-foreground/80 leading-relaxed line-clamp-2">
                    {asset.description}
                </p>
            </div>

            {/* Variable Overlap: The "Scientific Fit" */}
            <div className="bg-muted/30 rounded-2xl p-4 space-y-3 mb-6 relative z-10 border border-border/50">
                <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">Variable Coverage</span>
                    <span className="text-[10px] font-bold text-emerald-600">{overlapVariables.length} Matches</span>
                </div>
                
                <div className="flex flex-wrap gap-1.5">
                    {overlapVariables.map((v, i) => (
                        <div key={i} className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-700 text-[10px] font-bold border border-emerald-500/10">
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            {v}
                        </div>
                    ))}
                    {missingVariables.length > 0 && (
                        <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-orange-500/5 text-muted-foreground/60 text-[10px] font-bold border border-orange-500/10 grayscale">
                            <AlertCircle className="h-2.5 w-2.5" />
                            +{missingVariables.length} gaps
                        </div>
                    )}
                </div>
            </div>

            {/* Scientific Rationale */}
            <div className="space-y-2 mb-8 relative z-10">
                <div className="flex items-center gap-2">
                    <Sparkles className="h-3 w-3 text-primary/60" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary/80">Concierge Rationale</span>
                </div>
                <p className="text-xs italic text-muted-foreground/70 leading-relaxed font-medium">
                    "{scientificRationale}"
                </p>
            </div>

            {/* Footer: Selection Area */}
            <div className="mt-auto pt-4 border-t border-border/40 flex items-center justify-between gap-3 relative z-10">
                <div className="flex items-center gap-2 bg-emerald-500/5 px-2 py-1 rounded-lg border border-emerald-500/10">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    <span className="font-bold uppercase tracking-widest text-[8px] text-emerald-600">Fit for Study</span>
                </div>

                <Button 
                    size="sm" 
                    onClick={() => onSelect(asset.id)}
                    className={cn(
                        "h-8 text-[10px] font-bold uppercase tracking-widest px-4 rounded-xl shadow-sm transition-all",
                        isSelected ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "bg-primary text-primary-foreground hover:scale-105"
                    )}
                >
                    {isSelected ? (
                        <>Selected <CheckCircle2 className="h-3 w-3 ml-2" /></>
                    ) : (
                        <>Select Source <ArrowRight className="h-3 w-3 ml-2" /></>
                    )}
                </Button>
            </div>
        </motion.div>
    )
})
