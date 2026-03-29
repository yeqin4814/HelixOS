"use client"

import { useProtocolStore } from "@/lib/stores/protocol-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
    { id: 'intervention', label: isObservational ? 'Exposure' : 'Intervention', placeholder: isObservational ? 'e.g. History of smoking' : 'e.g. SGLT2 Inhibitor therapy', color: 'bg-emerald-500/10 text-emerald-700' },
    { id: 'comparison', label: isObservational ? 'Control' : 'Comparison', placeholder: 'e.g. Standard Metformin treatment', color: 'bg-amber-500/10 text-amber-700' },
    { id: 'outcome', label: 'Outcome', placeholder: 'e.g. Cardiovascular mortality risk at 5 years', color: 'bg-rose-500/10 text-rose-700' },
  ] as const


  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {segments.map((segment) => (
          <Card key={segment.id} className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden group">
            <div className={cn("h-1 w-full", segment.color.split(' ')[0])} />
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center justify-between">
                {segment.label}
                <span className={cn("text-[10px] px-2 py-0.5 rounded-full uppercase tracking-widest", segment.color)}>
                  {segment.id[0]}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                id={`pico-${segment.id}`}
                name={`pico-${segment.id}`}
                placeholder={segment.placeholder}
                value={activeProtocol.pico[segment.id]}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => updatePICO({ [segment.id]: e.target.value })}
                className="min-h-[100px] border-none focus-visible:ring-2 focus-visible:ring-indigo-500/20 px-0 resize-none bg-transparent placeholder:text-slate-400"
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
