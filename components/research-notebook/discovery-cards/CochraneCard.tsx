"use client"

import React, { useState } from "react"
import { CochraneResult } from "@/types/research"
import { AddToNotebookDropdown } from "../AddToNotebookDropdown"
import { CochraneEvidenceSummary } from "./CochraneEvidenceSummary"
import { cn } from "@/lib/utils"
import { ExternalLink, ChevronDown, ChevronUp } from "lucide-react"

interface CochraneCardProps {
  result: CochraneResult
  onAddToNotebook: (documentId: string, notebook?: string) => void
  onExportSummary?: (result: CochraneResult, format: 'markdown' | 'plaintext' | 'pdf') => void | Promise<void>
}

const STUDY_TYPE_COLORS: Record<string, string> = {
  "Systematic Review": "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
  "Rapid Review": "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
  "Protocol": "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
  "Plain Language Summary": "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
}

export function CochraneCard({ result, onAddToNotebook, onExportSummary }: CochraneCardProps) {
  const [showDropdown, setShowDropdown] = useState(false)
  const [showEvidenceSummary, setShowEvidenceSummary] = useState(false)

  // Truncate abstract to 200 characters
  const truncatedAbstract = result.abstract.length > 200 
    ? result.abstract.substring(0, 200) 
    : result.abstract

  const hasMoreContent = result.abstract.length > 200
  
  const studyTypeColor = STUDY_TYPE_COLORS[result.studyType] || "bg-gray-50 text-gray-700"

  const handleAddClick = () => {
    setShowDropdown(true)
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

      {/* Study Type and Year */}
      <div className="flex items-center gap-2 mb-4">
        <span className={cn(
          "inline-block px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border",
          studyTypeColor
        )}>
          {result.studyType}
        </span>
        <span className="text-muted-foreground/30">•</span>
        <span className="text-[11px] font-black tracking-widest text-muted-foreground/60 font-fira">{result.publicationYear}</span>
      </div>

      {/* Outcomes */}
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 mb-2 font-fira">Outcomes</p>
        <div className="flex flex-wrap gap-1.5">
          {result.outcomes.map((outcome, idx) => (
            <span key={idx} className="text-[12px] text-purple-600 dark:text-purple-400 bg-purple-500/5 px-2 py-0.5 rounded-md font-medium border border-purple-500/10">
              {outcome}
            </span>
          ))}
        </div>
      </div>

      {/* DOI */}
      {result.doi && (
        <div className="mb-4">
          <a 
            href={`https://doi.org/${result.doi}`} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-[10px] font-black uppercase tracking-widest text-primary/60 hover:text-primary transition-colors font-fira"
          >
            DOI: {result.doi}
          </a>
        </div>
      )}

      {/* Abstract */}
      <div className="relative mb-6 p-4 rounded-xl bg-muted/10 border border-border/30">
        <p className="text-[13px] text-muted-foreground/80 leading-relaxed font-medium">
          {truncatedAbstract}
          {hasMoreContent && (
            <span className="text-primary hover:underline cursor-pointer ml-1">Read more</span>
          )}
        </p>
      </div>

      {/* Evidence Summary Section */}
      {result.evidenceSummary && (
        <div className="mb-4">
          <button
            onClick={() => setShowEvidenceSummary(!showEvidenceSummary)}
            className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-primary hover:text-primary/80 mb-4 font-fira"
          >
            {showEvidenceSummary ? (
              <>
                <ChevronUp className="size-3" />
                Hide Evidence Summary
              </>
            ) : (
              <>
                <ChevronDown className="size-3" />
                View Evidence Summary
              </>
            )}
          </button>
          
          {showEvidenceSummary && (
            <CochraneEvidenceSummary
              result={result}
              onExport={handleExportSummary}
            />
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3 pt-6 border-t border-border/40">
        {showDropdown ? (
          <div className="w-full">
            <AddToNotebookDropdown
              documentId={result.cochID}
              source="cochrane"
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
              <span>View on Cochrane Library</span>
              <ExternalLink className="size-3" />
            </a>
          </>
        )}
      </div>
    </div>
  )
}

