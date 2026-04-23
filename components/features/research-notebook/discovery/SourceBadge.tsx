import React from "react"
import { Database, Globe, Search, ShieldAlert, Cpu } from "lucide-react"
import { cn } from "@/lib/utils"

interface SourceBadgeProps {
  source: string
  className?: string
}

export function SourceBadge({ source, className }: SourceBadgeProps) {
  const normalizedSource = source?.toLowerCase() || ""
  
  let icon = <Database className="w-2.5 h-2.5" />
  let label = source || "Evidence"
  let colors = "bg-muted/50 text-muted-foreground/60 border-border/20"

  if (normalizedSource.includes("pubmed")) {
    icon = <Globe className="w-2.5 h-2.5" />
    label = "PubMed"
    colors = "bg-blue-500/10 text-blue-500 border-blue-500/20"
  } else if (normalizedSource.includes("clinical")) {
    icon = <ShieldAlert className="w-2.5 h-2.5" />
    label = "ClinicalTrials.gov"
    colors = "bg-rose-500/10 text-rose-500 border-rose-500/20"
  } else if (normalizedSource.includes("foundry")) {
    icon = <Cpu className="w-2.5 h-2.5" />
    label = "Agent Foundry"
    colors = "bg-primary/10 text-primary border-primary/20"
  } else if (normalizedSource.includes("cochrane")) {
    icon = <Search className="w-2.5 h-2.5" />
    label = "Cochrane Library"
    colors = "bg-amber-500/10 text-amber-500 border-amber-500/20"
  }

  return (
    <div className={cn(
      "flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[8px] font-black uppercase tracking-[0.1em] font-fira backdrop-blur-sm shadow-sm",
      colors,
      className
    )}>
      {icon}
      <span>{label}</span>
    </div>
  )
}
