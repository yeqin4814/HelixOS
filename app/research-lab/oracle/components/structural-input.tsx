"use client"

import React from "react"
import { FlaskConical, Search, Info } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/atomic/card"
import { Input } from "@/components/atomic/input"
import { Button } from "@/components/atomic/button"
import { Badge } from "@/components/atomic/badge"
import { cn } from "@/lib/utils"

interface StructuralInputProps {
  searchQuery: string
  setSearchQuery: (val: string) => void
  onAnalyze: () => void
  isAnalyzing: boolean
  showResults: boolean
  activeData: any
}

export function StructuralInput({
  searchQuery,
  setSearchQuery,
  onAnalyze,
  isAnalyzing,
  showResults,
  activeData
}: StructuralInputProps) {
  return (
    <Card className="col-span-12 lg:col-span-4 bg-zinc-900/50 border-zinc-800 overflow-hidden shadow-2xl backdrop-blur-xl">
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-amber-500/5 pointer-events-none" />
      <CardHeader>
        <CardTitle className="flex items-center gap-2 uppercase tracking-tighter italic">
          <FlaskConical className="w-5 h-5 text-cyan-400" />
          Structural Input
        </CardTitle>
        <CardDescription className="text-zinc-500">
          Provide SMILES or IUPAC name for prophetic SAR analysis.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black font-mono text-zinc-500 uppercase tracking-widest">SMILES Notation</label>
          <div className="flex gap-2">
            <Input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter SMILES (e.g., CC(=O)N...)"
              className="bg-black border-zinc-800 text-zinc-300 font-mono text-xs focus-visible:ring-cyan-500 h-12 rounded-xl"
            />
            <button 
              onClick={onAnalyze} 
              disabled={isAnalyzing}
              className="bg-zinc-100 text-zinc-950 hover:bg-white px-4 rounded-xl transition-all disabled:opacity-50"
            >
              <Search className={cn("w-4 h-4", isAnalyzing && "animate-spin")} />
            </button>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/50 flex flex-col items-center justify-center min-h-[220px] gap-4 shadow-inner">
          {showResults ? (
            <div className="text-center space-y-4">
              <div className="w-32 h-32 bg-zinc-900 rounded-full flex items-center justify-center border border-zinc-800 shadow-xl overflow-hidden group">
                <img 
                  src="/placeholder_molecule.png" 
                  alt="Molecule structure" 
                  className="w-24 h-24 object-contain brightness-125 contrast-125 transition-transform duration-700 group-hover:scale-125"
                />
              </div>
              <p className="text-[10px] text-zinc-500 font-mono font-black uppercase tracking-widest">
                {activeData?.name || "Acetylsalicylic Acid (Aspirin)"}
              </p>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <Info className="w-8 h-8 text-zinc-700 mx-auto" />
              <p className="text-[10px] text-zinc-600 max-w-[200px] mx-auto italic uppercase font-black tracking-tighter">
                Enter a drug name (e.g., Rosiglitazone, Thalidomide, Vioxx) to begin SAR-based safety prediction.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4 pt-4 border-t border-zinc-800">
          <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest leading-none">
            <span className="text-zinc-500">Search Confidence</span>
            <span className="text-zinc-300 font-mono">{activeData ? "High (Verified)" : "Dynamic"}</span>
          </div>
          <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest leading-none">
            <span className="text-zinc-500">Therapeutic Class</span>
            <Badge variant="outline" className="text-cyan-400 border-cyan-400/30 bg-cyan-400/5 text-[8px] px-2 h-5 tracking-widest">
              {activeData?.class || "NSAID"}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
