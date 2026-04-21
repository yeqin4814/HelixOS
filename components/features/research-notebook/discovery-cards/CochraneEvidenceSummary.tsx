"use client"

import React, { useState } from "react"
import { CochraneResult } from "@/types/research"
import { Copy } from "lucide-react"
import { cn } from "@/lib/utils"

interface CochraneEvidenceSummaryProps {
  result: CochraneResult
  onExport: (result: CochraneResult, format: 'markdown' | 'plaintext' | 'pdf') => void | Promise<void>
}

export function CochraneEvidenceSummary({
  result,
  onExport,
}: CochraneEvidenceSummaryProps) {
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  const summary = result.evidenceSummary
  
  if (!summary) {
    return (
      <div className="text-muted-foreground/60 p-4 bg-muted/20 border border-border/50 rounded-xl font-medium text-sm text-center">
        No evidence summary available
      </div>
    )
  }

  const getGradeColor = (rating?: string) => {
    switch (rating) {
      case 'High':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
      case 'Moderate':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
      case 'Low':
        return 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'
      case 'Very Low':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
      default:
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20'
    }
  }

  const handleCopyToClipboard = async (format: 'markdown' | 'plaintext' | 'pdf') => {
    try {
      // For now, just show which format was copied
      // In a real app, we'd generate the content and copy it
      setCopiedFormat(format)
      setTimeout(() => setCopiedFormat(null), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const handleExport = async (format: 'markdown' | 'plaintext' | 'pdf') => {
    setIsExporting(true)
    try {
      await onExport(result, format)
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="space-y-6 p-6 bg-primary/[0.02] border border-primary/10 rounded-2xl backdrop-blur-sm">
      {/* GRADE Rating */}
      <div>
        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 block mb-3 font-fira">Evidence Quality (GRADE)</label>
        <div className={cn(
          "px-3 py-1 rounded-lg text-[11px] font-black uppercase tracking-widest border transition-all",
          getGradeColor(summary.gradeRating)
        )}>
          {summary.gradeRating || 'Not assessed'}
        </div>
      </div>

      {/* Main Findings */}
      <div>
        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 block mb-3 font-fira">Main Findings</label>
        <ul className="space-y-2">
          {summary.mainFindings.map((finding, i) => (
            <li key={i} className="flex gap-2.5 text-[13px] text-foreground font-medium group">
              <span className="text-primary/60 font-black">•</span>
              <span className="group-hover:text-primary transition-colors">{finding}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Study Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-card/50 p-4 rounded-xl border border-border/40 backdrop-blur-sm">
          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 block mb-1 font-fira">Studies</label>
          <div className="text-xl font-black text-foreground font-fira">{summary.numStudies}</div>
        </div>
        <div className="bg-card/50 p-4 rounded-xl border border-border/40 backdrop-blur-sm">
          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 block mb-1 font-fira">Participants</label>
          <div className="text-xl font-black text-foreground font-fira">{summary.numParticipants || 'N/A'}</div>
        </div>
      </div>

      {/* Risk of Bias */}
      {summary.riskOfBias && (
        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 block mb-3 font-fira">Risk of Bias</label>
          <div className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-muted/40 border border-border/40 inline-block text-foreground">
            {summary.riskOfBias}
          </div>
        </div>
      )}

      {/* Conclusion */}
      <div>
        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 block mb-3 font-fira">Protocol Conclusion</label>
        <p className="text-[13px] text-foreground italic bg-muted/20 p-4 rounded-xl border border-border/40 leading-relaxed font-medium">
          {summary.conclusion}
        </p>
      </div>

      {/* Limitations */}
      {summary.limitations && summary.limitations.length > 0 && (
        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 block mb-3 font-fira">Critical Limitations</label>
          <ul className="space-y-2">
            {summary.limitations.map((limitation, i) => (
              <li key={i} className="flex gap-2.5 text-[13px] text-muted-foreground/80 font-medium">
                <span className="text-muted-foreground/40 font-black">•</span>
                <span>{limitation}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Export actions */}
      <div className="flex flex-wrap gap-2 pt-6 border-t border-border/30">
        <button
          onClick={() => handleCopyToClipboard('markdown')}
          disabled={isExporting}
          className="px-4 py-2 text-[10px] font-black uppercase tracking-widest bg-muted text-muted-foreground rounded-xl hover:bg-muted/80 disabled:opacity-50 transition-all border border-border/40 font-fira flex items-center gap-2"
        >
          <Copy className="size-3" />
          {copiedFormat === 'markdown' ? 'Sync Cap' : 'Copy MD'}
        </button>
        
        <button
          onClick={() => handleExport('markdown')}
          disabled={isExporting}
          className="px-4 py-2 text-[10px] font-black uppercase tracking-widest bg-primary text-white rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-all shadow-lg shadow-primary/20 font-fira"
        >
          {isExporting ? 'Syncing...' : 'Export Rep'}
        </button>
      </div>
    </div>
  )
}
