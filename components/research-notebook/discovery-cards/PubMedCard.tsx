"use client"

import React, { useState } from "react"
import { PubMedResult } from "@/types/research"
import { AddToNotebookDropdown } from "../AddToNotebookDropdown"
import { cn } from "@/lib/utils"

interface PubMedCardProps {
  result: PubMedResult
  onAddToNotebook: (documentId: string, notebook?: string) => void
}

const EVIDENCE_LEVEL_COLORS: Record<string, string> = {
  "RCT": "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  "meta-analysis": "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  "observational": "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
  "systematic review": "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
}

export function PubMedCard({ result, onAddToNotebook }: PubMedCardProps) {
  const [showDropdown, setShowDropdown] = useState(false)
  
  // Truncate abstract to 200 characters
  const truncatedAbstract = result.abstract.length > 200 
    ? result.abstract.substring(0, 200) 
    : result.abstract

  const hasMoreContent = result.abstract.length > 200
  
  const evidenceStyle = EVIDENCE_LEVEL_COLORS[result.evidenceLevel] || "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20"

  const handleAddClick = () => {
    setShowDropdown(true)
  }

  const handleDropdownAdd = (notebookId: string) => {
    onAddToNotebook(result.pmid, notebookId)
    setShowDropdown(false)
  }

  return (
    <div className="group border border-border/60 rounded-2xl p-6 hover:shadow-premium hover:border-primary/40 transition-all bg-card relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity rounded-full pointer-events-none" />

      {/* Title */}
      <h3 className="text-base font-black mb-2 text-foreground font-fira leading-tight group-hover:text-primary transition-colors">
        {result.title}
      </h3>

      {/* Authors */}
      <p className="text-[13px] text-muted-foreground/70 mb-3 font-medium">
        {result.authors.join(", ")}
      </p>
      
      {/* Journal and Year */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-[11px] font-black uppercase tracking-wider text-primary/70 font-fira">{result.journal}</span>
        <span className="text-muted-foreground/30">•</span>
        <span className="text-[11px] font-black tracking-widest text-muted-foreground/60 font-fira">{result.publicationYear}</span>
      </div>

      {/* Evidence Level Badge */}
      <div className="mb-4">
        <span className={cn(
          "inline-block px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border",
          evidenceStyle
        )}>
          {result.evidenceLevel}
        </span>
      </div>

      {/* Abstract */}
      <div className="relative mb-6">
        <p className="text-[13px] text-muted-foreground/80 leading-relaxed font-medium">
          {truncatedAbstract}
          {hasMoreContent && (
            <span className="text-primary hover:underline cursor-pointer ml-1">Read more</span>
          )}
        </p>
      </div>

      {/* Source Links */}
      <div className="flex items-center gap-4 mb-6">
        {result.doi && (
          <a 
            href={`https://doi.org/${result.doi}`} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-[10px] font-black uppercase tracking-widest text-primary/60 hover:text-primary flex items-center gap-1 transition-colors font-fira"
          >
            DOI:{result.doi.substring(0, 15)}...
          </a>
        )}
        <a 
          href={result.url} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-[10px] font-black uppercase tracking-widest text-primary/60 hover:text-primary transition-colors font-fira"
        >
          View on PubMed
        </a>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-4 border-t border-border/40">
        {showDropdown ? (
          <div className="w-full">
            <AddToNotebookDropdown
              documentId={result.pmid}
              source="pubmed"
              onAdd={handleDropdownAdd}
            />
          </div>
        ) : (
          <button
            onClick={handleAddClick}
            className="w-full py-2.5 bg-primary text-white rounded-xl hover:bg-primary/90 text-[11px] font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-[0.98] transition-all font-fira"
          >
            Add to Notebook
          </button>
        )}
      </div>
    </div>
  )
}
