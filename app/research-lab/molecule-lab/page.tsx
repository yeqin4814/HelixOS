"use client"

import { FlaskConical, Settings2 } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { Progress } from "@/components/atomic/progress"

import { useMoleculeLab } from "./hooks/use-molecule-lab"
import { ComputationPanel } from "./components/computation-panel"
import { MoleculeViewport } from "./components/molecule-viewport"
import { LeadOptimizerPanel } from "./components/lead-optimizer-panel"
import { BindingOraclePanel } from "./components/binding-oracle-panel"
import { MoleculeActivityHub } from "./components/molecule-activity-hub"

export default function MoleculeLabPage() {
  const {
    isComputing,
    showResults,
    gpuLoad,
    isGenerating,
    generationProgress,
    mutations,
    activities,
    simulationResult,
    selectedMolecule,
    setSelectedMolecule,
    handleRunSimulation,
    handleRunGenerativeSweep,
    handleApplyMutation,
    setMutations
  } = useMoleculeLab()

  return (
    <div className="flex-1 flex flex-col p-8 bg-zinc-950 text-zinc-100 overflow-y-auto min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-10 text-left">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-500 font-mono text-sm tracking-tighter uppercase mb-1">
            <FlaskConical className="w-4 h-4" />
            <span>Scientific Research Center (The Molecule Lab)</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-600 bg-clip-text text-transparent italic">
            Structure-Activity Sandbox
          </h1>
          <p className="text-zinc-500 max-w-2xl italic font-medium">
            De novo lead optimization using decentralized GPU clusters and quantum geometry solvers.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg flex items-center gap-4">
             <div className="space-y-1">
               <div className="text-[10px] text-zinc-600 uppercase font-black tracking-widest leading-none">GPU VRAM</div>
               <div className="text-sm font-mono text-zinc-300">{(gpuLoad/10).toFixed(1)}GB / 48GB</div>
             </div>
             <Progress value={gpuLoad} className="w-16 h-1 bg-zinc-950" indicatorClassName="bg-blue-500" />
          </div>
          <Button variant="outline" className="border-zinc-800 bg-zinc-900/50 rounded-lg h-12 px-6 font-bold text-xs uppercase tracking-widest">
            <Settings2 className="w-4 h-4 mr-2" />
            Parameters
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Left Sidebar */}
        <div className="col-span-12 lg:col-span-3 space-y-6">
          <ComputationPanel 
            selectedMolecule={selectedMolecule} 
            onSelectMolecule={setSelectedMolecule} 
          />
          <LeadOptimizerPanel 
            isGenerating={isGenerating}
            generationProgress={generationProgress}
            mutations={mutations}
            onRunSweep={handleRunGenerativeSweep}
            onApplyMutation={handleApplyMutation}
            onClearMutations={() => setMutations([])}
          />
        </div>

        {/* Center Canvas */}
        <div className="col-span-12 lg:col-span-6 flex flex-col gap-8">
          <MoleculeViewport 
            isComputing={isComputing}
            showResults={showResults}
            selectedMolecule={selectedMolecule}
            simulationResult={simulationResult}
            onRunSimulation={handleRunSimulation}
          />
          <MoleculeActivityHub activities={activities} className="h-[250px]" />
        </div>

        {/* Right Sidebar */}
        <div className="col-span-12 lg:col-span-3">
          <BindingOraclePanel 
            showResults={showResults}
            selectedMolecule={selectedMolecule}
            simulationResult={simulationResult}
          />
        </div>
      </div>
    </div>
  )
}
