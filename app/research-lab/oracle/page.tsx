"use client"

import { Activity, ChevronRight } from "lucide-react"
import { useSafetyOracle } from "./hooks/use-safety-oracle"
import { SafetyHeader } from "./components/safety-header"
import { StructuralInput } from "./components/structural-input"
import { SafetyResults } from "./components/safety-results"

export default function SafetyOraclePage() {
  const {
    isAnalyzing,
    searchQuery,
    setSearchQuery,
    showResults,
    activeData,
    handleAnalyze
  } = useSafetyOracle()

  return (
    <div className="flex-1 flex flex-col p-8 bg-zinc-950 text-zinc-100 overflow-y-auto min-h-screen">
      <SafetyHeader />

      <div className="grid grid-cols-12 gap-8">
        {/* Input & Search Section */}
        <div className="col-span-12 lg:col-span-4">
          <StructuralInput 
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            showResults={showResults}
            activeData={activeData}
          />
        </div>

        {/* Prediction Results */}
        <div className="col-span-12 lg:col-span-8">
          <SafetyResults 
            showResults={showResults}
            activeData={activeData}
          />
        </div>
      </div>

      {/* Footer / Context */}
      <div className="mt-12 p-10 rounded-[2.5rem] bg-gradient-to-r from-zinc-900 via-black to-zinc-900 border border-zinc-800 flex items-center justify-between gap-10 shadow-2xl relative overflow-hidden group">
        <div className="absolute inset-0 bg-cyan-500/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="flex items-center gap-10 relative z-10">
          <div className="p-5 bg-cyan-500/10 rounded-2xl border border-cyan-500/20 shadow-lg shadow-cyan-900/10">
            <Activity className="w-8 h-8 text-cyan-400" />
          </div>
          <div className="space-y-1 text-left">
            <h4 className="text-xl font-black uppercase tracking-tighter italic text-zinc-100">Real-World Bridge Active</h4>
            <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest leading-relaxed">Cross-referencing predictions with 14M EMR records in Evidence Center.</p>
          </div>
        </div>
        <ChevronRight className="w-8 h-8 text-zinc-800 group-hover:text-zinc-500 transition-all group-hover:translate-x-2 relative z-10" />
      </div>
    </div>
  )
}
