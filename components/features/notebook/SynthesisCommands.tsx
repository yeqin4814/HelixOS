"use client"

import { Sparkles, BarChart3, Lightbulb, Target, Dna } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"

interface SynthesisDimension {
  id: string
  label: string
  icon: React.ReactNode
  color: string
}

interface SynthesisCommandsProps {
  onSynthesize: (dimension: string) => void
}

const DIMENSIONS: SynthesisDimension[] = [
  { id: 'meta', label: 'Meta-Analysis', icon: <BarChart3 className="w-3.5 h-3.5" />, color: 'text-primary' },
  { id: 'hypothesis', label: 'Hypothesis Gen', icon: <Lightbulb className="w-3.5 h-3.5" />, color: 'text-amber-600' },
  { id: 'endpoints', label: 'Endpoint Harmonize', icon: <Target className="w-3.5 h-3.5" />, color: 'text-emerald-600' },
  { id: 'mechanistic', label: 'Pathway Mapping', icon: <Dna className="w-3.5 h-3.5" />, color: 'text-rose-600' }
]

export function SynthesisCommands({ onSynthesize }: SynthesisCommandsProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Synthesis Command Center</span>
        <Badge variant="outline" className="text-[9px] bg-primary/5 text-primary border-primary/20 font-black tracking-widest">AGENT_V4_READY</Badge>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {DIMENSIONS.map(dim => (
          <Button
            key={dim.id}
            variant="outline"
            onClick={() => onSynthesize(dim.id)}
            className="bg-card/50 border-border hover:border-primary/30 hover:bg-card text-[10px] font-bold uppercase tracking-widest h-auto py-5 px-4 flex flex-col gap-3 group transition-all rounded-[2rem] relative overflow-hidden shadow-sm"
          >
            <div className={cn("p-2.5 rounded-2xl bg-background border border-border group-hover:scale-110 transition-transform", dim.color)}>
              {dim.icon}
            </div>
            <span className="text-foreground">{dim.label}</span>
            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Sparkles className="w-3 h-3 text-primary/30" />
            </div>
          </Button>
        ))}
      </div>
    </div>
  )
}
