"use client"

import React from "react"
import { Cpu, ChevronRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"
import { MOLECULE_TEMPLATES } from "../constants/molecule-templates"

interface ComputationPanelProps {
  selectedMolecule: string
  onSelectMolecule: (name: string) => void
}

export function ComputationPanel({ selectedMolecule, onSelectMolecule }: ComputationPanelProps) {
  return (
    <Card className="bg-zinc-900/30 border-zinc-800 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2 uppercase tracking-tighter italic">
          <Cpu className="w-4 h-4 text-blue-500" />
          Computation Engine
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-[10px] uppercase text-zinc-600 font-black tracking-widest px-1">Basis Set</label>
          <div className="p-3 bg-black rounded-lg border border-zinc-800 text-xs text-zinc-400 flex justify-between items-center font-mono">
            B3LYP / 6-31G**
            <ChevronRight className="w-3 h-3 text-zinc-700" />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-[10px] uppercase text-zinc-600 font-black tracking-widest px-1">Simulation Type</label>
          <div className="p-3 bg-black rounded-lg border border-zinc-800 text-xs text-zinc-400 flex justify-between items-center font-mono">
            Geometry Optimization
            <ChevronRight className="w-3 h-3 text-zinc-700" />
          </div>
        </div>
        <div className="space-y-4 pt-4 border-t border-zinc-800">
          <div className="text-[10px] text-zinc-600 uppercase font-black tracking-widest leading-none mb-3 px-1">Core Templates</div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(MOLECULE_TEMPLATES).map((tpl) => (
              <Badge 
                key={tpl}
                onClick={() => onSelectMolecule(tpl)}
                variant="outline" 
                className={cn(
                  "cursor-pointer px-3 py-1 text-[10px] font-bold rounded-lg transition-all",
                  selectedMolecule === tpl ? "bg-blue-500/20 border-blue-500 text-blue-300" : "bg-zinc-950 border-zinc-800 text-zinc-600 hover:text-zinc-300"
                )}
              >
                {tpl}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
