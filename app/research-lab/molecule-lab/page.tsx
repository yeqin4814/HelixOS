"use client"

import { useState } from "react"
import { 
  FlaskConical, 
  Cpu, 
  Zap, 
  ChevronRight, 
  Box,
  Layers,
  Sparkles,
  Play,
  Settings2,
  Info,
  Dna,
  History,
  Activity,
  ArrowRight
} from "lucide-react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

import { useProgram } from "@/context/program-context"
import { MoleculeActivityHub, type MoleculeActivity, type ActivityStatus } from "./components/molecule-activity-hub"
import { runMoleculeSimulation } from "@/lib/actions/research-actions"

export default function MoleculeLabPage() {
  const { showToast } = useToast()
  const { activeProgram, updateProgram } = useProgram()
  const [isComputing, setIsComputing] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [gpuLoad, setGpuLoad] = useState(0)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [mutations, setMutations] = useState<any[]>([])
  const [activities, setActivities] = useState<MoleculeActivity[]>([])
  const [simulationResult, setSimulationResult] = useState<any>(null)

  const MOLECULE_TEMPLATES: Record<string, any> = {
    "Aspirin": { smiles: "CC(=O)OC1=CC=CC=C1C(=O)O", energy: -124.5, affinity: -6.2 },
    "Ibuprofen": { smiles: "CC(C)CC1=CC=C(C=C1)C(C)C(=O)O", energy: -152.1, affinity: -7.1 },
    "Paracetamol": { smiles: "CC(=O)NC1=CC=C(O)C=C1", energy: -118.8, affinity: -5.4 }
  }

  const [selectedMolecule, setSelectedMolecule] = useState<string>(activeProgram?.candidateName && MOLECULE_TEMPLATES[activeProgram.candidateName] ? activeProgram.candidateName : "Aspirin")

  const addActivity = (title: string, status: ActivityStatus, description?: string) => {
    const newActivity: MoleculeActivity = {
      id: Math.random().toString(36).substring(2, 9),
      title,
      description,
      status,
      timestamp: Date.now()
    }
    setActivities(prev => [...prev.slice(-19), newActivity])
  }

  const handleRunSimulation = async () => {
    setIsComputing(true)
    setShowResults(false)
    setSimulationResult(null)
    
    addActivity(`Simulation: ${selectedMolecule}`, "loading", "Allocating GPU nodes for quantum geometry solver...")

    // Animate GPU load
    const interval = setInterval(() => {
      setGpuLoad(Math.floor(Math.random() * 40) + 60)
    }, 100)

    try {
        const smiles = (MOLECULE_TEMPLATES[selectedMolecule]?.smiles || selectedMolecule) as string;
        const response = await runMoleculeSimulation(smiles)

        if (response.success) {
            const result = response.data as any
            setSimulationResult(result)
            
            if (activeProgram) {
                updateProgram(activeProgram.id, {
                    smiles: result.smiles,
                    bindingAffinity: result.affinity,
                    candidateName: selectedMolecule,
                    stage: "biomarkers"
                })
            }
            
            addActivity("Simulation Success", "success", `Calculated Affinity: ${result.affinity} kcal/mol. Result synced to Nexus.`)
            setShowResults(true)
        } else {
            addActivity("Simulation Failed", "error", response.error || "Simulation engine returned a critical error.")
        }
    } catch (err) {
        addActivity("System Fault", "error", "Local agent disconnected from compute mesh.")
    } finally {
        clearInterval(interval)
        setGpuLoad(0)
        setIsComputing(false)
    }
  }

  const handleRunGenerativeSweep = () => {
    setIsGenerating(true)
    setGenerationProgress(0)
    addActivity("Generative Sweep", "loading", "Agent synthesizing chemical variants with optimized LogP...")

    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 5
      })
    }, 100)

    setTimeout(() => {
      setIsGenerating(false)
      const currentAffinity = simulationResult?.affinity || MOLECULE_TEMPLATES[selectedMolecule]?.affinity || -7.0
      const newMutations = [
        { name: `${selectedMolecule}-F1`, smiles: "C1=CC(=C(C=C1C(=O)O)F)F", impact: 1.2, affinity: currentAffinity - 1.2 },
        { name: `${selectedMolecule}-Me`, smiles: "CC1=CC=C(C=C1)C(C)C(=O)O", impact: 0.8, affinity: currentAffinity - 0.8 },
        { name: `${selectedMolecule}-Cl`, smiles: "C1=CC(=C(C=C1C(=O)O)Cl)Cl", impact: -0.4, affinity: currentAffinity + 0.4 },
      ]
      setMutations(newMutations)
      addActivity("Sweep Complete", "info", `Proposed ${newMutations.length} optimized variants based on SAR peaks.`)
    }, 2500)
  }

  const handleApplyMutation = (mutation: any) => {
    if (activeProgram) {
      updateProgram(activeProgram.id, {
        smiles: mutation.smiles,
        bindingAffinity: mutation.affinity,
        candidateName: mutation.name
      })
    }
    setSelectedMolecule(mutation.name)
    setMutations([])
    addActivity("Candidate Updated", "success", `${mutation.name} set as primary lead for program.`)
  }

  return (
    <div className="flex-1 flex flex-col p-8 bg-zinc-950 text-zinc-100 overflow-y-auto min-h-screen">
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
          <div className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center gap-4">
             <div className="space-y-1">
               <div className="text-[10px] text-zinc-600 uppercase font-black tracking-widest leading-none">GPU VRAM</div>
               <div className="text-sm font-mono text-zinc-300">{(gpuLoad/10).toFixed(1)}GB / 48GB</div>
             </div>
             <Progress value={gpuLoad} className="w-16 h-1 bg-zinc-950" indicatorClassName="bg-blue-500" />
          </div>
          <Button variant="outline" className="border-zinc-800 bg-zinc-900/50 rounded-xl h-12 px-6 font-bold text-xs uppercase tracking-widest">
            <Settings2 className="w-4 h-4 mr-2" />
            Parameters
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Left Sidebar: Settings */}
        <div className="col-span-12 lg:col-span-3 space-y-6">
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
                      onClick={() => setSelectedMolecule(tpl)}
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

          <Card className="bg-gradient-to-br from-blue-950/20 to-black border-zinc-800 p-8 flex flex-col items-start gap-6 text-left relative overflow-hidden group">
             <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                <Sparkles className="w-6 h-6 text-blue-400" />
             </div>
             <div className="space-y-2 relative z-10">
               <h4 className="text-sm font-black uppercase tracking-tighter italic text-blue-400">Agentic Lead Optimizer</h4>
               <p className="text-xs text-zinc-500 leading-relaxed italic">AI-agent can propose chemical variants with optimized LogP and Binding Affinity.</p>
             </div>
             
             {isGenerating ? (
               <div className="w-full space-y-4 pt-2">
                  <div className="flex justify-between text-[10px] font-mono text-blue-500 uppercase animate-pulse">
                    <span>Synthesizing SAR...</span>
                    <span>{generationProgress}%</span>
                  </div>
                  <Progress value={generationProgress} className="h-0.5 bg-blue-950" indicatorClassName="bg-blue-500" />
               </div>
             ) : mutations.length > 0 ? (
               <div className="w-full space-y-3">
                  <div className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mb-1">Proposed Variants</div>
                  {mutations.map((m, i) => (
                    <div 
                      key={i} 
                      onClick={() => handleApplyMutation(m)}
                      className="p-4 rounded-xl bg-black/40 border border-blue-900/20 hover:border-blue-500/50 cursor-pointer transition-all hover:-translate-y-1 shadow-lg"
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[11px] font-bold text-white uppercase italic tracking-tighter">{m.name}</span>
                        <span className={cn(
                          "text-[9px] font-mono font-black",
                          m.impact > 0 ? "text-emerald-500" : "text-rose-500"
                        )}>{m.impact > 0 ? "+" : ""}{m.impact} kcal</span>
                      </div>
                      <div className="text-[9px] text-zinc-700 font-mono truncate">{m.smiles}</div>
                    </div>
                  ))}
                  <Button 
                    variant="ghost" 
                    onClick={() => setMutations([])}
                    className="w-full text-[9px] h-8 text-zinc-700 hover:text-zinc-400 uppercase tracking-widest font-black"
                  >
                    Clear Mutations
                  </Button>
               </div>
             ) : (
               <Button 
                onClick={handleRunGenerativeSweep}
                className="w-full bg-blue-600/10 border border-blue-500/50 text-blue-400 hover:bg-blue-600/20 font-black text-[10px] uppercase tracking-[0.2em] h-12 rounded-xl"
               >
                 Run Generative Sweep
               </Button>
             )}
             <Sparkles className="absolute -bottom-10 -right-10 w-32 h-32 text-blue-500/5 group-hover:scale-125 transition-transform duration-1000" />
          </Card>
        </div>

        {/* Center: Interactive Designer */}
        <div className="col-span-12 lg:col-span-6 flex flex-col gap-8">
          <Card className="flex-1 bg-black border-zinc-800 relative overflow-hidden flex flex-col min-h-[550px] shadow-2xl">
             <div className="absolute top-6 left-6 z-10 space-y-2">
                <Badge className="bg-zinc-900/80 backdrop-blur-md border-zinc-800 text-zinc-400 text-[10px] font-mono px-3 py-1">Active View: Ball & Stick</Badge>
             </div>
             <div className="absolute top-6 right-6 z-10 flex gap-3">
                <Button size="icon" variant="ghost" className="h-10 w-10 text-zinc-600 hover:text-white bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-xl">
                   <Box className="w-5 h-5" />
                </Button>
                <Button size="icon" variant="ghost" className="h-10 w-10 text-zinc-600 hover:text-white bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-xl">
                   <Layers className="w-5 h-5" />
                </Button>
             </div>
             
             <div className="flex-1 flex flex-col items-center justify-center p-12">
                {isComputing ? (
                  <div className="text-center space-y-8">
                     <div className="relative w-32 h-32 mx-auto">
                        <div className="absolute inset-0 bg-blue-500/10 blur-3xl animate-pulse rounded-full" />
                        <div className="absolute inset-0 border-2 border-blue-500/10 rounded-full flex items-center justify-center border-t-blue-500 animate-spin" />
                        <div className="absolute inset-4 border border-blue-500/5 rounded-full flex items-center justify-center border-b-blue-900 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '3s' }} />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Activity className="w-8 h-8 text-blue-500 animate-pulse" />
                        </div>
                     </div>
                     <p className="text-sm font-mono text-blue-500 uppercase tracking-widest animate-pulse">Energizing Forcefields...</p>
                  </div>
                ) : showResults ? (
                  <div className="w-full h-full flex items-center justify-center relative group">
                     {/* Using a DNA icon as a placeholder for a complex molecule since assets aren't available */}
                     <div className="relative w-64 h-64 flex items-center justify-center">
                       <div className="absolute inset-0 bg-blue-500/5 blur-3xl rounded-full group-hover:bg-blue-500/10 transition-colors" />
                       <FlaskConical className="w-32 h-32 text-blue-500/20 absolute -rotate-12 translate-x-12 translate-y-12" />
                       <Dna className="w-48 h-48 text-blue-500 relative z-10 drop-shadow-[0_0_50px_rgba(59,130,246,0.3)] animate-in zoom-in duration-1000" />
                     </div>
                     <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 px-6 py-2 rounded-full text-[10px] font-mono text-zinc-500 uppercase">
                        <span>Lattice: Optimized</span>
                        <div className="w-1 h-1 rounded-full bg-blue-500" />
                        <span>SMILES: {selectedMolecule}</span>
                     </div>
                  </div>
                ) : (
                  <div className="text-center space-y-10 group cursor-pointer" onClick={handleRunSimulation}>
                     <div className="w-24 h-24 rounded-full border-2 border-dashed border-zinc-900 flex items-center justify-center group-hover:border-blue-500/50 transition-all hover:scale-110 active:scale-95 bg-zinc-950 shadow-inner">
                        <Play className="w-10 h-10 text-zinc-900 group-hover:text-blue-500 transition-colors ml-1 fill-transparent group-hover:fill-blue-500/10" />
                     </div>
                     <div className="space-y-2">
                        <p className="text-zinc-600 text-xs font-black uppercase tracking-[0.2em] group-hover:text-blue-500 transition-colors">Initiate Simulation</p>
                        <p className="text-[10px] text-zinc-800 italic">GPU Compute Ready for {selectedMolecule}</p>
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
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-500 font-black text-[10px] px-6 h-10 rounded-xl uppercase tracking-widest">Save Lead Candidate</Button>
                  <Button size="sm" variant="ghost" className="text-zinc-600 hover:text-white font-black text-[10px] uppercase tracking-widest">Export SDF</Button>
                </div>
              </div>
           </Card>

           <MoleculeActivityHub activities={activities} className="h-[250px]" />
        </div>

        {/* Right Sidebar: Prediction & History */}
        <div className="col-span-12 lg:col-span-3 space-y-6">
           <Card className="bg-zinc-900/30 border-zinc-800 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2 uppercase tracking-tighter italic">
                <Zap className="w-4 h-4 text-amber-500" />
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
                    <span className="text-lg font-mono font-black text-emerald-500 italic tracking-tighter">{showResults ? `${simulationResult?.affinity || MOLECULE_TEMPLATES[selectedMolecule]?.affinity || "..."} kcal/mol` : "--"}</span>
                  </div>
                 <div className="space-y-2">
                    <div className="flex justify-between text-[8px] text-zinc-700 uppercase font-black tracking-widest">Docking Score Threshold</div>
                    <Progress value={showResults ? Math.abs((MOLECULE_TEMPLATES[selectedMolecule]?.affinity || 0) * 10) : 0} className="h-1 bg-zinc-950" indicatorClassName="bg-emerald-500" />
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
               <p className="text-[10px] text-zinc-700 mt-2 uppercase font-black tracking-widest flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                 Active Cloud Node
                </p>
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
      </div>
    </div>
  )
}
