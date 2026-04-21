"use client"

import { useProtocolStore } from "@/lib/stores/protocol-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card"
import { Input } from "@/components/atomic/input"
import { Label } from "@/components/atomic/label"
import { Textarea } from "@/components/atomic/textarea"
import { cn } from "@/lib/utils"

export default function PicoEditor() {
  const { activeProtocol, updatePICO } = useProtocolStore()

  if (!activeProtocol) return (
    <div className="flex items-center justify-center h-full text-muted-foreground">
      Select or create a protocol to start editing PICO.
    </div>
  )

  const isObservational = activeProtocol.studyType === 'observational'
  const picoType = isObservational ? 'PECO' : 'PICO'

  const segments = [
    { id: 'population', label: 'Population', placeholder: 'e.g. Patients with Type 2 Diabetes', color: 'bg-blue-500/10 text-blue-700' },
    { id: 'intervention', label: isObservational ? 'Exposure' : 'Intervention', placeholder: isObservational ? 'e.g. History of smoking' : 'e.g. SGLT2 Inhibitor therapy', color: 'bg-success/10 text-emerald-700' },
    { id: 'comparison', label: isObservational ? 'Control' : 'Comparison', placeholder: 'e.g. Standard Metformin treatment', color: 'bg-warning/10 text-amber-700' },
    { id: 'outcome', label: 'Outcome', placeholder: 'e.g. Cardiovascular mortality risk at 5 years', color: 'bg-rose-500/10 text-rose-700' },
  ] as const


  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {segments.map((segment) => (
          <div 
            key={segment.id} 
            className="group relative bg-[#0D0E15] border border-white/5 rounded-3xl overflow-hidden transition-all duration-500 hover:border-primary/30 hover:shadow-premium shadow-lg"
          >
            <div className={cn("absolute top-0 left-0 h-1 w-full opacity-50 group-hover:opacity-100 transition-opacity", segment.color.split(' ')[0])} />
            
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] group-hover:text-primary transition-colors">
                  {segment.label}
                </Label>
                <div className={cn("h-8 w-8 rounded-xl flex items-center justify-center font-black text-xs shadow-inner", segment.color)}>
                  {segment.id[0].toUpperCase()}
                </div>
              </div>
              
              <Textarea
                id={`pico-${segment.id}`}
                name={`pico-${segment.id}`}
                placeholder={segment.placeholder}
                value={activeProtocol.pico[segment.id]}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => updatePICO({ [segment.id]: e.target.value })}
                className="min-h-[140px] border-none focus-visible:ring-0 px-0 resize-none bg-transparent text-slate-200 placeholder:text-slate-600 font-medium leading-relaxed selection:bg-primary/30"
              />
              
              <div className="flex items-center justify-between pt-2 border-t border-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-widest italic">Helix AI Assisted</span>
                {activeProtocol.pico[segment.id].length > 0 && (
                  <div className="h-1.5 w-1.5 rounded-full bg-success shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
