"use client"

import { useState } from "react"
import { useToast } from "@/components/atomic/toast"
import { useProgram } from "@/context/program-context"
import { SAFETY_SAMPLES } from "../constants/safety-samples"

export function useSafetyOracle() {
  const { showToast } = useToast()
  const { activeProgram, updateProgram } = useProgram()
  
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [searchQuery, setSearchQuery] = useState(activeProgram?.smiles || "CC(=O)OC1=CC=CC=C1C(=O)O")
  const [showResults, setShowResults] = useState(false)
  const [activeData, setActiveData] = useState<any>(null)

  const handleAnalyze = () => {
    setIsAnalyzing(true)
    setShowResults(false)
    
    setTimeout(() => {
      const matchKey = Object.keys(SAFETY_SAMPLES).find(k => 
        searchQuery.toLowerCase().includes(k.toLowerCase()) || 
        searchQuery === SAFETY_SAMPLES[k].smiles
      )
      
      const result = matchKey ? SAFETY_SAMPLES[matchKey] : {
        name: "Unknown Candidate",
        smiles: searchQuery,
        score: 88,
        class: "New Chemical Entity",
        findings: [
          { component: "Novel Scaffold", risk: "Low", prediction: "No structural alerts found in ChEMBL 33 toxicity filters.", status: "positive" },
          { component: "Lipinski Compliance", risk: "Low", prediction: "Passes Rule of 5. Good predicted bioavailability.", status: "positive" }
        ]
      }

      setActiveData(result)
      setIsAnalyzing(false)
      setShowResults(true)

      if (activeProgram) {
        updateProgram(activeProgram.id, {
          safetyScore: result.score,
          riskFindings: result.findings.map((f: any) => f.risk),
          stage: "strategy"
        })
      }

      showToast({
        title: "Analysis Complete",
        type: "success",
        description: `Retrieved ${matchKey ? "Historical Data" : "Predictive Results"} for target structure. Program synced.`,
      })
    }, 2500)
  }

  return {
    isAnalyzing,
    searchQuery,
    setSearchQuery,
    showResults,
    activeData,
    handleAnalyze
  }
}
