"use client"

import { useState } from "react"
import { useToast } from "@/components/atomic/toast"
import { useProgram } from "@/context/program-context"
import { runMoleculeSimulation } from "@/lib/actions/research-actions"
import { MOLECULE_TEMPLATES } from "../constants/molecule-templates"
import { type MoleculeActivity, type ActivityStatus } from "../components/molecule-activity-hub"

export function useMoleculeLab() {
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
  const [selectedMolecule, setSelectedMolecule] = useState<string>(
    activeProgram?.candidateName && MOLECULE_TEMPLATES[activeProgram.candidateName] 
      ? activeProgram.candidateName 
      : "Aspirin"
  )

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

  return {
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
  }
}
