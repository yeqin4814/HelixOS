"use client"

import React from "react"
import Link from "next/link"
import { Zap, Dna, ArrowRight, History, ChevronRight, Cpu } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card"
import { Button } from "@/components/atomic/button"
import { Progress } from "@/components/atomic/progress"
import { Badge } from "@/components/atomic/badge"
import { MOLECULE_TEMPLATES } from "../constants/molecule-templates"

interface BindingOraclePanelProps {
  showResults: boolean
  selectedMolecule: string
  simulationResult: any
}

export function BindingOraclePanel({ showResults, selectedMolecule, simulationResult }: BindingOraclePanelProps) {
  return (
    <div className="space-y-6">
      <Card className="bg-zinc-900/30 border-zinc-800 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2 uppercase tracking-tighter italic">
            <Zap className="w-4 h-4 text-warning" />
            Binding Oracle
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="p-6 rounded-2xl bg-black border border-zinc-800 space-y-4 shadow-inner">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-zinc-600 uppercase font-black tracking-widest leading-none">Mapping Target</span>
              <span className="text-xs font-black text-white italic">PD-L1 (6VCN)</span>
            </div>
            <div className="flex justify-between items-center bg-zinc-950/50 p-3 rounded-xl border border-zinc-900">
              <span className="text-[10px] text-zinc-600 uppercase font-black tracking-widest leading-none">Affinity Delta</span>
              <span className="text-lg font-mono font-black text-success italic tracking-tighter">
                {showResults ? `${simulationResult?.affinity || MOLECULE_TEMPLATES[selectedMolecule]?.affinity || "..."} kcal/mol` : "--"}
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-[8px] text-zinc-700 uppercase font-black tracking-widest">Docking Score Threshold</div>
              <Progress 
                value={showResults ? Math.abs((simulationResult?.affinity || MOLECULE_TEMPLATES[selectedMolecule]?.affinity || 0) * 10) : 0} 
                className="h-1 bg-zinc-950" 
                indicatorClassName="bg-emerald-500" 
              />
            </div>
          </div>
          
          <div className="space-y-4 pt-4 border-t border-zinc-800">
            <div className="text-[10px] font-black uppercase text-zinc-600 tracking-[0.2em] px-1">Structural Neighbors</div>
            <div className="space-y-3">
              {[
                { name: "SO-1284", sim: 0.94, aff: -8.1 },
                { name: "SO-1282", sim: 0.88, aff: -7.6 },
                { name: "SO-1190", sim: 0.82, aff: -7.2 },
              ].map((comp, i) => (
                <div key={i} className="flex justify-between items-center p-3 rounded-xl border border-zinc-900/50 hover:border-zinc-800 transition-colors group cursor-pointer bg-black/20">
                  <div className="space-y-1">
                    <div className="text-[11px] text-zinc-400 font-mono font-bold group-hover:text-white transition-colors uppercase">{comp.name}</div>
                    <div className="text-[9px] text-zinc-700 uppercase font-black tracking-tighter italic">Sim: {comp.sim}</div>
                  </div>
                  <div className="text-sm font-mono font-black text-zinc-600 group-hover:text-zinc-100 transition-colors">{comp.aff}</div>
                </div>
              ))}
            </div>
          </div>

          {showResults && (
            <Link href="/research-lab/biomarkers" className="block w-full">
              <Button className="w-full bg-cyan-600/10 border border-cyan-500/50 text-cyan-400 hover:bg-cyan-600/20 gap-3 font-black text-[10px] uppercase tracking-widest h-14 rounded-2xl shadow-lg shadow-cyan-900/10">
                <Dna className="w-4 h-4" />
                Biomarker Sentinel
                <ArrowRight className="w-4 h-4 ml-auto" />
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>

      <Card className="bg-zinc-900/30 border-zinc-800 backdrop-blur-md overflow-hidden relative group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Cpu className="w-12 h-12 text-zinc-400" />
        </div>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-[10px] uppercase text-zinc-600 font-black tracking-widest">Compute Wallet</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-mono font-black text-white tracking-tighter italic">$1,240<span className="text-zinc-700">.21</span></div>
          <div className="text-[10px] text-zinc-700 mt-2 uppercase font-black tracking-widest flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Active Cloud Node
          </div>
        </CardContent>
      </Card>
      
      <Button variant="ghost" className="w-full h-12 border border-zinc-900 rounded-xl text-zinc-700 hover:text-zinc-500 flex items-center justify-between px-6 group transition-all">
        <div className="flex items-center gap-3">
          <History className="w-4 h-4" />
          <span className="text-[10px] font-black uppercase tracking-widest">Simulation History</span>
        </div>
        <ChevronRight className="w-4 h-4 opacity-30 group-hover:opacity-100 transition-opacity" />
      </Button>
    </div>
  )
}
