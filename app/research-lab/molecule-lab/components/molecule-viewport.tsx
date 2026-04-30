"use client"

import React from "react"
import { Box, Layers, Play, Activity } from "lucide-react"
import { Card, CardContent } from "@/components/atomic/card"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { MoleculeViewer3D } from "./molecule-viewer-3d"
import { MOLECULE_TEMPLATES } from "../constants/molecule-templates"

interface MoleculeViewportProps {
  isComputing: boolean
  showResults: boolean
  selectedMolecule: string
  simulationResult: any
  onRunSimulation: () => void
}

export function MoleculeViewport({ 
  isComputing, 
  showResults, 
  selectedMolecule, 
  simulationResult, 
  onRunSimulation 
}: MoleculeViewportProps) {
  return (
    <Card className="flex-1 bg-black border-zinc-800 relative overflow-hidden flex flex-col min-h-[550px] shadow-2xl">
      <div className="absolute top-6 left-6 z-10 space-y-2">
        <Badge className="bg-zinc-900/80 backdrop-blur-md border-zinc-800 text-zinc-400 text-[10px] font-mono px-3 py-1">Active View: Ball & Stick</Badge>
      </div>
      <div className="absolute top-6 right-6 z-10 flex gap-3">
        <Button size="icon" variant="ghost" className="h-10 w-10 text-zinc-600 hover:text-white bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-lg">
          <Box className="w-5 h-5" />
        </Button>
        <Button size="icon" variant="ghost" className="h-10 w-10 text-zinc-600 hover:text-white bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-lg">
          <Layers className="w-5 h-5" />
        </Button>
      </div>
      
      <div className="flex-1 flex flex-col items-center justify-center p-0 relative min-h-[500px]">
        {isComputing ? (
          <div className="text-center space-y-8 absolute inset-0 flex flex-col items-center justify-center z-20 bg-black/50 backdrop-blur-sm">
            <div className="relative w-32 h-32 mx-auto">
              <div className="absolute inset-0 bg-blue-500/10 blur-3xl animate-pulse rounded-full" />
              <div className="absolute inset-0 border-2 border-blue-500/10 rounded-full flex items-center justify-center border-t-blue-500 animate-spin" />
              <div className="absolute inset-4 border border-blue-500/5 rounded-full flex items-center justify-center border-b-blue-900 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '3s' }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <Activity className="w-8 h-8 text-blue-500 animate-pulse" />
              </div>
            </div>
            <p className="text-sm font-mono text-blue-500 uppercase tracking-widest animate-pulse italic">Energizing Forcefields...</p>
          </div>
        ) : showResults ? (
          <div className="w-full h-full flex items-center justify-center relative group min-h-[500px]">
            <MoleculeViewer3D moleculeName={selectedMolecule} />
            <div className="absolute top-4 left-6 z-10">
              <Badge className="bg-emerald-500/10 border-emerald-500/50 text-success text-[10px] font-black uppercase tracking-widest animate-in fade-in slide-in-from-left duration-1000">
                3D Structure Optimized
              </Badge>
            </div>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 px-6 py-2 rounded-full text-[10px] font-mono text-zinc-500 uppercase z-20">
              <span>Lattice: {selectedMolecule.includes("-") ? "Variant" : "Native"}</span>
              <div className="w-1 h-1 rounded-full bg-blue-500" />
              <span>SMILES: {MOLECULE_TEMPLATES[selectedMolecule]?.smiles || "Custom"}</span>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-10 group cursor-pointer" onClick={onRunSimulation}>
            <div className="w-32 h-32 rounded-full border-2 border-dashed border-zinc-900 flex items-center justify-center group-hover:border-blue-500/50 transition-all hover:scale-110 active:scale-95 bg-zinc-950 shadow-inner">
              <Play className="w-12 h-12 text-zinc-900 group-hover:text-blue-500 transition-colors ml-1 fill-transparent group-hover:fill-blue-500/10" />
            </div>
            <div className="space-y-2">
              <p className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.2em] group-hover:text-blue-500 transition-colors">Initiate Quantum Simulation</p>
              <p className="text-[10px] text-zinc-800 italic uppercase">GPU Compute Ready for {selectedMolecule}</p>
            </div>
          </div>
        )}
      </div>

      <div className="h-20 border-t border-zinc-800 bg-zinc-950/80 backdrop-blur-md flex items-center justify-between px-8">
        <div className="flex gap-8">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-zinc-600 uppercase font-black tracking-widest leading-none">Potential Energy</span>
            <span className="text-sm font-mono font-bold text-white">{showResults ? `${simulationResult?.energy || MOLECULE_TEMPLATES[selectedMolecule]?.energy} eV` : "0.000 eV"}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-zinc-600 uppercase font-black tracking-widest leading-none">Dipole Moment</span>
            <span className="text-sm font-mono font-bold text-white">{showResults ? "1.45 D" : "---"}</span>
          </div>
        </div>
        <div className="flex gap-3">
          <Button size="sm" className="bg-blue-600 hover:bg-blue-500 font-black text-[10px] px-6 h-10 rounded-lg uppercase tracking-widest">Save Lead Candidate</Button>
          <Button size="sm" variant="ghost" className="text-zinc-600 hover:text-white font-black text-[10px] uppercase tracking-widest">Export SDF</Button>
        </div>
      </div>
    </Card>
  )
}
