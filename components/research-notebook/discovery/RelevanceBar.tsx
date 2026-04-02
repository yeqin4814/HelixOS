"use client"

import React from "react"
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { FindingCard } from "@/types/research"
import { Zap } from "lucide-react"

interface RelevanceBarProps {
  finding: FindingCard
}

export function RelevanceBar({ finding }: RelevanceBarProps) {
  const weights = finding.analytics?.weights || {
    semantic_fit: 0.4,
    recency: 0.3,
    authority: 0.2,
    clinical_impact: 0.1
  }

  return (
    <div className="flex flex-col gap-2 pt-3 border-t border-border/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-1.5 w-24 bg-muted rounded-full overflow-hidden gap-0.5">
            <div className="h-full bg-primary/70 transition-all duration-500" style={{ width: `${(weights.semantic_fit) * 100}%` }} />
            <div className="h-full bg-emerald-400/70 transition-all duration-500" style={{ width: `${(weights.recency) * 100}%` }} />
            <div className="h-full bg-amber-400/70 transition-all duration-500" style={{ width: `${(weights.authority) * 100}%` }} />
            <div className="h-full bg-rose-400/70 transition-all duration-500" style={{ width: `${(weights.clinical_impact) * 100}%` }} />
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-[10px] font-black text-primary uppercase cursor-help hover:opacity-80 transition-opacity">
                  {Math.round(finding.relevance * 100)}% Helix REL
                </span>
              </TooltipTrigger>
              <TooltipContent className="p-3 bg-card border-border shadow-premium rounded-xl w-60">
                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase text-primary mb-1">Scout Weighting Engine</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-muted-foreground uppercase tracking-widest">Semantic Fit</span>
                      <span className="text-[9px] font-bold text-foreground">{Math.round((weights.semantic_fit) * 100)}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-muted-foreground uppercase tracking-widest">Recency</span>
                      <span className="text-[9px] font-bold text-foreground">{Math.round((weights.recency) * 100)}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-muted-foreground uppercase tracking-widest">Authority</span>
                      <span className="text-[9px] font-bold text-foreground">{Math.round((weights.authority) * 100)}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-muted-foreground uppercase tracking-widest">Impact</span>
                      <span className="text-[9px] font-bold text-foreground">{Math.round((weights.clinical_impact) * 100)}%</span>
                    </div>
                  </div>
                  <div className="pt-2 mt-2 border-t border-border/30">
                    <p className="text-[8px] text-muted-foreground/60 italic leading-tight uppercase font-medium">
                      Reinforced by RL agentic feedback loop at {new Date().toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div className="flex items-center gap-3">
          {finding.analytics?.citations !== undefined && (
            <span className="flex items-center gap-1 text-[9px] font-bold text-muted-foreground/50 uppercase">
              <Zap className="w-2.5 h-2.5 text-primary/40 fill-primary/10" />
              {finding.analytics.citations} Citations
            </span>
          )}
          <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-tighter">{finding.source}</span>
        </div>
      </div>
    </div>
  )
}
