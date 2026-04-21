"use client"

import React from "react"
import { Badge } from "@/components/atomic/badge"
import { FindingCard } from "@/types/research"

interface EvidenceMetadataProps {
  finding: FindingCard
  variant?: "compact" | "detailed"
}

export function EvidenceMetadata({ finding, variant = "compact" }: EvidenceMetadataProps) {
  const isDetailed = variant === "detailed"

  return (
    <div className="space-y-4">
      {/* Primary Context Row */}
      <div className="flex items-center gap-3">
        <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 text-[8px] font-black tracking-widest uppercase py-0.5">
          {finding.type}
        </Badge>
        <span className="text-[9px] font-black text-muted-foreground/50 uppercase tracking-tighter">
          {finding.source} • {finding.year}
        </span>
      </div>

      {/* Entity Chips */}
      <div className="flex flex-wrap gap-1.5">
        {finding.entities.map((entity, i) => (
          <span 
            key={`${entity}-${i}`}
            className="text-[8px] font-black uppercase px-2 py-0.5 rounded-md bg-muted/40 border border-border/10 text-muted-foreground/60 transition-colors hover:text-foreground"
          >
            {entity}
          </span>
        ))}
      </div>

      {/* Analytics Visualization (Detailed Only) */}
      {isDetailed && finding.analytics && (
        <div className="pt-4 border-t border-border/30 grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <p className="text-[8px] font-black uppercase text-muted-foreground/40">Clinical Evidence Weight</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: `${finding.relevance * 100}%` }} />
              </div>
              <span className="text-[10px] font-black text-primary">{Math.round(finding.relevance * 100)}%</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between border-l border-border/30 pl-6">
            <div className="text-center">
              <p className="text-[10px] font-bold text-foreground">{finding.analytics?.citations || '0'}</p>
              <p className="text-[7px] font-black uppercase text-muted-foreground/50">Citations</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-bold text-foreground">{finding.analytics?.impactFactor?.toFixed(1) || '0.0'}</p>
              <p className="text-[7px] font-black uppercase text-muted-foreground/50">IF</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-bold text-success">{((finding.analytics?.confidence || 0.88) * 100).toFixed(0)}%</p>
              <p className="text-[7px] font-black uppercase text-muted-foreground/50">Conf.</p>
            </div>
            {finding.analytics?.confirmations !== undefined && (
              <div className="text-center">
                <p className="text-xl font-bold text-primary">{finding.analytics.confirmations}</p>
                <p className="text-[7px] font-black uppercase text-muted-foreground/50">Confirmations</p>
              </div>
            )}
            {finding.analytics?.superseded_by && (
              <div className="text-center">
                <Badge variant="destructive" className="animate-pulse py-0 px-2 text-[6px]">STALE</Badge>
                <p className="text-[7px] font-black uppercase text-rose-500 mt-1">Superseded</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
