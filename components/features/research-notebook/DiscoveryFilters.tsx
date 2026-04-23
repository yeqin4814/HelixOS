import { cn } from "@/lib/utils"
import { ShieldCheck, Microscope, Calendar } from "lucide-react"

interface DiscoveryFiltersProps {
  evidenceLevel: string
  setEvidenceLevel: (val: string) => void
  population: string
  setPopulation: (val: string) => void
  timeHorizon: string
  setTimeHorizon: (val: string) => void
}

export function DiscoveryFilters({
  evidenceLevel,
  setEvidenceLevel,
  population,
  setPopulation,
  timeHorizon,
  setTimeHorizon
}: DiscoveryFiltersProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-2">
      <div className="space-y-4">
        <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/60 flex items-center gap-2">
          <ShieldCheck className="w-3 h-3" /> Evidence Level
        </h4>
        <div className="flex flex-wrap gap-2">
          {['all', 'meta-analysis', 'clinical-trial'].map(f => (
            <button
              key={f}
              onClick={() => setEvidenceLevel(f)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all",
                evidenceLevel === f ? "bg-primary text-white" : "bg-muted/50 text-muted-foreground/40 hover:bg-muted"
              )}
            >
              {f.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 border-l border-border/10 pl-8">
        <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-rose-500/60 flex items-center gap-2">
          <Microscope className="w-3 h-3" /> Population
        </h4>
        <div className="flex flex-wrap gap-2">
          {['human', 'animal', 'in-vitro'].map(f => (
            <button
              key={f}
              onClick={() => setPopulation(f)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all",
                population === f ? "bg-rose-500 text-white" : "bg-muted/50 text-muted-foreground/40 hover:bg-muted"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 border-l border-border/10 pl-8">
        <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-success/60 flex items-center gap-2">
          <Calendar className="w-3 h-3" /> Time Horizon
        </h4>
        <div className="flex flex-wrap gap-2">
          {['2024', 'recent', 'all'].map(f => (
            <button
              key={f}
              onClick={() => setTimeHorizon(f)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all",
                timeHorizon === f ? "bg-success text-white" : "bg-muted/50 text-muted-foreground/40 hover:bg-muted"
              )}
            >
              {f === 'recent' ? 'Last 12mo' : f}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
