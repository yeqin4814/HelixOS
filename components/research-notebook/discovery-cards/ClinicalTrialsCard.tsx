"use client"

import React, { useState } from "react"
import { ClinicalTrialResult } from "@/types/research"
import { AddToNotebookDropdown } from "../AddToNotebookDropdown"
import { cn } from "@/lib/utils"
import { ExternalLink } from "lucide-react"

interface ClinicalTrialsCardProps {
  result: ClinicalTrialResult
  onAddToNotebook: (documentId: string, notebook?: string) => void
}

const STATUS_COLORS: Record<string, string> = {
  "Recruiting": "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  "Completed": "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
  "Withdrawn": "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  "Terminated": "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  "Active, not recruiting": "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  "Not yet recruiting": "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
}

const PHASE_COLORS: Record<string, string> = {
  "Phase 1": "bg-slate-500/5 text-slate-600 dark:text-slate-400 border-slate-500/10",
  "Phase 2": "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
  "Phase 3": "bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/30",
  "Phase 4": "bg-slate-500/20 text-slate-600 dark:text-slate-400 border-slate-500/40",
  "Not Applicable": "bg-slate-500/5 text-slate-600 dark:text-slate-400 border-slate-500/10",
}

export function ClinicalTrialsCard({ result, onAddToNotebook }: ClinicalTrialsCardProps) {
  const [showDropdown, setShowDropdown] = useState(false)

  const statusColor = STATUS_COLORS[result.status] || "bg-gray-50 text-gray-700"
  const phaseColor = PHASE_COLORS[result.phase] || "bg-gray-50 text-gray-700"

  const handleAddClick = () => {
    setShowDropdown(true)
  }

  const handleDropdownAdd = (notebookId: string) => {
    onAddToNotebook(result.nctId, notebookId)
    setShowDropdown(false)
  }

  return (
    <div className="group border border-border/60 rounded-2xl p-6 hover:shadow-premium hover:border-primary/40 transition-all bg-card relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity rounded-full pointer-events-none" />

      {/* Title */}
      <h3 className="text-base font-black mb-4 text-foreground font-fira leading-tight group-hover:text-primary transition-colors">
        {result.title}
      </h3>

      {/* Status, Phase, and Study Type Badges */}
      <div className="flex flex-wrap gap-2 mb-6">
        <span className={cn(
          "inline-block px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest border",
          statusColor
        )}>
          {result.status}
        </span>
        <span className={cn(
          "inline-block px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest border",
          phaseColor
        )}>
          {result.phase}
        </span>
        <span className="inline-block px-2 py-0.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest">
          {result.studyType}
        </span>
      </div>

      {/* Conditions */}
      <div className="mb-4">
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 mb-2 font-fira">Conditions</p>
        <div className="flex flex-wrap gap-1.5">
          {result.conditions.map((condition, idx) => (
            <span key={idx} className="text-[12px] text-foreground bg-muted/20 px-2 py-0.5 rounded-md font-medium border border-border/30">
              {condition}
            </span>
          ))}
        </div>
      </div>

      {/* Interventions */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 mb-2 font-fira">Interventions</p>
        <div className="flex flex-wrap gap-1.5">
          {result.interventions.map((intervention, idx) => (
            <span key={idx} className="text-[12px] text-blue-600 dark:text-blue-400 bg-blue-500/5 px-2 py-0.5 rounded-md font-medium border border-blue-500/10">
              {intervention}
            </span>
          ))}
        </div>
      </div>

      {/* Trial Details */}
      <div className="grid grid-cols-2 gap-4 mb-6 p-4 rounded-xl bg-muted/10 border border-border/30">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 mb-0.5 font-fira">Start Date</p>
          <p className="text-[13px] font-bold text-foreground">{result.startDate}</p>
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 mb-0.5 font-fira">Enrollment</p>
          <p className="text-[13px] font-bold text-foreground">{result.enrollmentCount}</p>
        </div>
      </div>

      {/* Locations */}
      <div className="mb-8">
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 mb-2 font-fira">Locations</p>
        <div className="flex flex-wrap gap-1.5">
          {result.locations.slice(0, 3).map((location, idx) => (
            <span key={idx} className="text-[11px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded-md font-bold border border-emerald-500/10">
              {location}
            </span>
          ))}
          {result.locations.length > 3 && (
            <span className="text-[11px] text-muted-foreground/60 bg-muted/10 px-2 py-0.5 rounded-md font-bold border border-border/30">
              +{result.locations.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 pt-6 border-t border-border/40">
        {showDropdown ? (
          <div className="w-full">
            <AddToNotebookDropdown
              documentId={result.nctId}
              source="clinical-trials"
              onAdd={handleDropdownAdd}
            />
          </div>
        ) : (
          <>
            <button
              onClick={handleAddClick}
              className="w-full py-3 bg-primary text-white rounded-xl hover:bg-primary/90 text-[11px] font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-[0.98] transition-all font-fira"
            >
              Add to Notebook
            </button>
            <a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 border border-border/60 text-muted-foreground hover:text-foreground rounded-xl hover:bg-muted/10 text-[11px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 font-fira"
            >
              <span>View on ClinicalTrials.gov</span>
              <ExternalLink className="size-3" />
            </a>
          </>
        )}
      </div>
    </div>
  )
}
