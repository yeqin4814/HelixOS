'use client';

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ClinicalTrialResult } from "@/types/research"
import { AddToNotebookDropdown } from "../AddToNotebookDropdown"
import { cn } from "@/lib/utils"
import { ExternalLink, Zap, FlaskConical, Calendar, Users, MapPin, ChevronDown, Plus } from "lucide-react"

interface ClinicalTrialsCardProps {
  result: ClinicalTrialResult
  vault?: 'personal' | 'foundry'
  onAddToNotebook: (documentId: string, notebook?: string) => void
  onPromote?: (documentId: string) => void
}

const STATUS_STYLES: Record<string, { bg: string; text: string; glow: string }> = {
  "Recruiting": { 
    bg: "bg-emerald-500/10 border-emerald-500/20", 
    text: "text-emerald-600 dark:text-emerald-400", 
    glow: "shadow-[0_0_15px_-3px_rgba(16,185,129,0.3)]" 
  },
  "Completed": { 
    bg: "bg-blue-500/10 border-blue-500/20", 
    text: "text-blue-600 dark:text-blue-400", 
    glow: "" 
  },
  "Withdrawn": { 
    bg: "bg-rose-500/10 border-rose-500/20", 
    text: "text-rose-600 dark:text-rose-400", 
    glow: "" 
  },
  "Terminated": { 
    bg: "bg-rose-500/10 border-rose-500/20", 
    text: "text-rose-600 dark:text-rose-400", 
    glow: "" 
  },
  "Active, not recruiting": { 
    bg: "bg-amber-500/10 border-amber-500/20", 
    text: "text-amber-600 dark:text-amber-400", 
    glow: "shadow-[0_0_15px_-3px_rgba(245,158,11,0.3)]" 
  },
}

export function ClinicalTrialsCard({ result, onAddToNotebook, vault = 'personal', onPromote }: ClinicalTrialsCardProps) {
  const [showDropdown, setShowDropdown] = useState(false)
  const isFoundry = vault === 'foundry'

  const statusStyle = STATUS_STYLES[result.status] || {
    bg: "bg-slate-500/10 border-slate-500/20",
    text: "text-slate-600 dark:text-slate-400",
    glow: ""
  }

  const handleDropdownAdd = (notebookId: string) => {
    onAddToNotebook(result.nctId, notebookId)
    setShowDropdown(false)
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      className={cn(
        "group relative flex flex-col h-full rounded-[2rem] border overflow-hidden transition-all duration-500",
        isFoundry 
          ? "bg-gradient-to-br from-primary/5 via-primary/[0.02] to-transparent border-primary/20 shadow-lg shadow-primary/5 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/40" 
          : "bg-card border-border/60 hover:border-primary/30 hover:shadow-premium"
      )}
    >
      {/* Liquid Glass Background Elements */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/5 blur-[80px] rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none group-hover:bg-purple-500/10 transition-colors duration-700" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary/5 blur-[60px] rounded-full translate-y-1/4 -translate-x-1/4 pointer-events-none" />

      {/* Header Info */}
      <div className="relative p-6 pb-4">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
              <FlaskConical className="w-4 h-4 text-primary" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 font-fira">Clinical Trial</span>
          </div>
          
          {isFoundry ? (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-primary/10 rounded-full border border-primary/20 shadow-glow-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-[9px] font-black text-primary uppercase tracking-[0.1em]">Foundry Node</span>
            </div>
          ) : (
             <div className="px-3 py-1 bg-muted/40 rounded-full border border-border/40">
                <span className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-[0.1em]">{result.nctId}</span>
             </div>
          )}
        </div>

        <h3 className="text-base font-black leading-tight text-foreground group-hover:text-primary transition-colors duration-300 font-fira mb-4 line-clamp-3">
          {result.title}
        </h3>

        {/* Status & Phase Badges */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className={cn(
            "px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] border transition-all duration-500",
            statusStyle.bg,
            statusStyle.text,
            statusStyle.glow
          )}>
            {result.status}
          </span>
          <span className="px-3 py-1 bg-muted/40 rounded-xl border border-border/40 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
            {result.phase || "Not Applicable"}
          </span>
          <span className="px-3 py-1 bg-indigo-500/5 rounded-xl border border-indigo-500/10 text-[9px] font-black uppercase tracking-[0.2em] text-indigo-600/60 dark:text-indigo-400/60">
            {result.studyType}
          </span>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-muted/20 border border-border/40 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-background border border-border/40 flex items-center justify-center">
              <Calendar className="w-3.5 h-3.5 text-muted-foreground/40" />
            </div>
            <div>
              <p className="text-[8px] font-black uppercase tracking-wider text-muted-foreground/40">Start Date</p>
              <p className="text-[11px] font-black text-foreground">{result.startDate || "N/A"}</p>
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-muted/20 border border-border/40 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-background border border-border/40 flex items-center justify-center">
              <Users className="w-3.5 h-3.5 text-muted-foreground/40" />
            </div>
            <div>
              <p className="text-[8px] font-black uppercase tracking-wider text-muted-foreground/40">Enrollment</p>
              <p className="text-[11px] font-black text-foreground">{result.enrollmentCount?.toLocaleString() || "0"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Conditions & Interventions Segment */}
      <div className="relative px-6 py-4 flex-1">
        <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-border/40 to-transparent" />
        
        <div className="mb-4">
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/40 mb-2 font-fira">Target Conditions</p>
          <div className="flex flex-wrap gap-1.5">
            {result.conditions.slice(0, 3).map((condition, idx) => (
              <span key={idx} className="text-[10px] font-bold text-foreground px-2 py-0.5 rounded-lg bg-muted/40 border border-border/40">
                {condition}
              </span>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-indigo-500/40 mb-2 font-fira">Study Interventions</p>
          <div className="flex flex-wrap gap-1.5">
            {result.interventions.slice(0, 2).map((intervention, idx) => (
              <span key={idx} className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-lg bg-indigo-500/5 border border-indigo-500/10">
                {intervention}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="relative p-6 pt-4 mt-auto">
        <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-border/40 to-transparent" />
        
        <div className="flex items-center gap-3 mb-4">
          <a 
            href={result.url} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="flex-1 flex items-center justify-center gap-2 h-10 rounded-xl bg-muted/40 hover:bg-muted transition-colors text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 group/link"
          >
            ClinicalTrials.gov
            <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
          
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center border transition-all",
              showDropdown ? "bg-primary/10 border-primary/20 text-primary" : "bg-background border-border/60 text-muted-foreground/40 hover:border-primary/30"
            )}
          >
            <ChevronDown className={cn("w-4 h-4 transition-transform duration-300", showDropdown && "rotate-180")} />
          </button>
        </div>

        <AnimatePresence>
          {showDropdown && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 overflow-hidden"
            >
              <div className="p-1 rounded-2xl bg-muted/30 border border-border/40">
                <AddToNotebookDropdown
                  documentId={result.nctId}
                  source="clinical-trials"
                  onAdd={handleDropdownAdd}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isFoundry ? (
          <button
            onClick={() => onPromote?.(result.nctId)}
            className="w-full py-3.5 bg-gradient-to-r from-primary to-indigo-600 text-white rounded-2xl hover:shadow-[0_0_30px_-5px_rgba(var(--primary-rgb),0.5)] text-[11px] font-black uppercase tracking-[0.2em] hover:scale-[1.02] active:scale-[0.98] transition-all font-fira flex items-center justify-center gap-3 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 hover:opacity-100 transition-opacity" />
            <Zap className="w-4 h-4 fill-white" />
            Collect to Workspace
          </button>
        ) : (
          <button
            onClick={() => setShowDropdown(true)}
            className="w-full py-3.5 bg-foreground text-background rounded-2xl hover:bg-foreground/90 text-[11px] font-black uppercase tracking-[0.2em] shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all font-fira flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add to Notebook
          </button>
        )}
      </div>
    </motion.div>
  )
}

