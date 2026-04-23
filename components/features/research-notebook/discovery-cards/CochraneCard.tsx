'use client';

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { CochraneResult } from "@/types/research"
import { AddToNotebookDropdown } from "../AddToNotebookDropdown"
import { CochraneEvidenceSummary } from "./CochraneEvidenceSummary"
import { cn } from "@/lib/utils"
import { ExternalLink, ChevronDown, ChevronUp, Zap, Library, GraduationCap, Plus, Sparkles } from "lucide-react"

interface CochraneCardProps {
  result: CochraneResult
  vault?: 'personal' | 'foundry'
  onAddToNotebook: (documentId: string, notebook?: string) => void
  onPromote?: (documentId: string) => void
  onExportSummary?: (result: CochraneResult, format: 'markdown' | 'plaintext' | 'pdf') => void | Promise<void>
}

const STUDY_TYPE_STYLES: Record<string, { bg: string; text: string; glow: string }> = {
  "Systematic Review": { 
    bg: "bg-indigo-500/10 border-indigo-500/20", 
    text: "text-indigo-600 dark:text-indigo-400", 
    glow: "shadow-[0_0_15px_-3px_rgba(99,102,241,0.3)]" 
  },
  "Rapid Review": { 
    bg: "bg-orange-500/10 border-orange-500/20", 
    text: "text-orange-600 dark:text-orange-400", 
    glow: "" 
  },
  "Protocol": { 
    bg: "bg-slate-500/10 border-slate-500/20", 
    text: "text-slate-600 dark:text-slate-400", 
    glow: "" 
  },
  "Plain Language Summary": { 
    bg: "bg-cyan-500/10 border-cyan-500/20", 
    text: "text-cyan-600 dark:text-cyan-400", 
    glow: "" 
  },
}

export function CochraneCard({ result, onAddToNotebook, vault = 'personal', onPromote, onExportSummary }: CochraneCardProps) {
  const [showDropdown, setShowDropdown] = useState(false)
  const isFoundry = vault === 'foundry'
  const [showEvidenceSummary, setShowEvidenceSummary] = useState(false)

  const truncatedAbstract = result.abstract.length > 220 
    ? result.abstract.substring(0, 220) + "..." 
    : result.abstract

  const studyTypeStyle = STUDY_TYPE_STYLES[result.studyType] || {
    bg: "bg-slate-500/10 border-slate-500/20",
    text: "text-slate-600 dark:text-slate-400",
    glow: ""
  }

  const handleDropdownAdd = (notebookId: string) => {
    onAddToNotebook(result.cochID, notebookId)
    setShowDropdown(false)
  }

  const handleExportSummary = async (resultToExport: CochraneResult, format: 'markdown' | 'plaintext' | 'pdf') => {
    if (onExportSummary) {
      await onExportSummary(resultToExport, format)
    }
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
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 blur-[80px] rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none group-hover:bg-indigo-500/10 transition-colors duration-700" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary/5 blur-[60px] rounded-full translate-y-1/4 -translate-x-1/4 pointer-events-none" />

      {/* Header Info */}
      <div className="relative p-6 pb-4">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
              <Library className="w-4 h-4 text-primary" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 font-fira">Cochrane Evidence</span>
          </div>
          
          {isFoundry ? (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-primary/10 rounded-full border border-primary/20 shadow-glow-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-[9px] font-black text-primary uppercase tracking-[0.1em]">Foundry Node</span>
            </div>
          ) : (
             <div className="px-3 py-1 bg-muted/40 rounded-full border border-border/40">
                <span className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-[0.1em]">Meta-Synthesis</span>
             </div>
          )}
        </div>

        <h3 className="text-base font-black leading-tight text-foreground group-hover:text-primary transition-colors duration-300 font-fira mb-3 line-clamp-3">
          {result.title}
        </h3>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-muted-foreground/60 mb-4">
          <div className="flex items-center gap-1">
             <GraduationCap className="w-3 h-3" />
             <span className="truncate max-w-[150px]">{result.authors[0]} {result.authors.length > 1 && `et al.`}</span>
          </div>
          <span className="opacity-30">•</span>
          <span className="font-fira font-black text-[10px] uppercase tracking-widest text-muted-foreground/40">{result.publicationYear}</span>
        </div>

        {/* Study Type Badge */}
        <div className="flex flex-wrap items-center gap-3">
           <span className={cn(
            "px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] border transition-all duration-500",
            studyTypeStyle.bg,
            studyTypeStyle.text,
            studyTypeStyle.glow
          )}>
            {result.studyType}
          </span>
          
          {result.doi && (
            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/20">
              DOI: {result.doi.substring(0, 10)}...
            </span>
          )}
        </div>
      </div>

      {/* Abstract Segment */}
      <div className="relative px-6 py-4 flex-1">
        <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-border/40 to-transparent" />
        <p className="text-[13px] text-muted-foreground/80 leading-relaxed font-medium mb-4">
          {truncatedAbstract}
        </p>

        {/* Outcomes */}
        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/40 mb-2 font-fira">Clinical Outcomes</p>
          <div className="flex flex-wrap gap-1.5">
            {result.outcomes.slice(0, 3).map((outcome, idx) => (
              <span key={idx} className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-lg bg-indigo-500/5 border border-indigo-500/10">
                {outcome}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Evidence Summary Section */}
      {result.evidenceSummary && (
        <div className="px-6 py-2">
          <button
            onClick={() => setShowEvidenceSummary(!showEvidenceSummary)}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-all font-fira group/summary"
          >
            <Sparkles className="size-3 group-hover:rotate-12 transition-transform" />
            {showEvidenceSummary ? "Hide Intel Summary" : "View Intel Summary"}
            <ChevronDown className={cn("size-3 transition-transform duration-300", showEvidenceSummary && "rotate-180")} />
          </button>
          
          <AnimatePresence>
            {showEvidenceSummary && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 overflow-hidden"
              >
                <CochraneEvidenceSummary
                  result={result}
                  onExport={handleExportSummary}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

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
            Cochrane Library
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
                  documentId={result.cochID}
                  source="cochrane"
                  onAdd={handleDropdownAdd}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isFoundry ? (
          <button
            onClick={() => onPromote?.(result.cochID)}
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


