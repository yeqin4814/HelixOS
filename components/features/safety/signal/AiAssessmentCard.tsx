"use client"

import { Sparkles, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { type AiCitation } from "../types"

interface AiAssessmentCardProps {
  heading?: string
  text: string
  citations: AiCitation[]
  rationale?: string
}

/**
 * AiAssessmentCard — Elicit-inspired evidence card for AI-generated signal assessment.
 *
 * Visual conventions (established in Wave 3 for Phase 10 AI generation):
 * - Machine text is labeled with a muted [AI] badge (pv-ai-label class)
 * - Reviewer rationale is labeled with a branded [Reviewer] badge
 * - Inline [n] markers expand to citation tooltips
 */
export function AiAssessmentCard({ heading = "Preliminary Assessment", text, citations, rationale }: AiAssessmentCardProps) {
  return (
    <div className="rounded-[24px] border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/15 dark:bg-amber-500/10">
      {/* AI label — pv-ai-label convention */}
      <div className="flex items-center gap-2">
        <span className="pv-ai-label flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.22em] text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
          <Sparkles className="h-3 w-3" />
          AI
        </span>
        <span className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500 dark:text-stone-500">
          {heading}
        </span>
      </div>

      {/* AI-generated text with inline citation markers */}
      <p className="mt-3 text-sm leading-7 text-slate-800 dark:text-stone-200">
        <InlineAssessmentText text={text} citations={citations} />
      </p>

      {/* Citations key */}
      {citations.length > 0 && (
        <div className="mt-3 space-y-1">
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-stone-500">Evidence trace</p>
          {citations.map((c, i) => (
            <p key={c.id} className="text-[10px] leading-5 text-slate-500 dark:text-stone-500">
              <span className="font-black text-slate-700 dark:text-stone-400">[{i + 1}]</span>{" "}
              <span className="uppercase tracking-[0.1em]">{c.sourceType.replace(/_/g, " ")}</span>
              {" · "}
              {c.label}
            </p>
          ))}
        </div>
      )}

      {/* Reviewer rationale — human-authored section */}
      <div className="mt-4 rounded-[18px] border border-slate-200 bg-white/85 p-4 dark:border-white/10 dark:bg-stone-950/55">
        <div className="mb-2 flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.22em] text-slate-700 dark:border-white/15 dark:bg-white/[0.06] dark:text-stone-300">
            <User className="h-3 w-3" />
            Reviewer
          </span>
          <span className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500 dark:text-stone-500">Rationale</span>
        </div>
        <p
          className={cn(
            "text-sm leading-6",
            rationale ? "text-slate-800 dark:text-stone-200" : "italic text-slate-500 dark:text-stone-600",
          )}
        >
          {rationale ?? "No reviewer rationale recorded. Add rationale before transitioning signal state."}
        </p>
      </div>
    </div>
  )
}

/**
 * Renders assessment text with [n] citation markers as styled inline spans.
 */
function InlineAssessmentText({ text, citations }: { text: string; citations: AiCitation[] }) {
  // Replace [n] markers with styled spans
  const parts = text.split(/(\[\d+\])/g)
  return (
    <>
      {parts.map((part, i) => {
        const match = part.match(/^\[(\d+)\]$/)
        if (match) {
          const idx = parseInt(match[1], 10) - 1
          const citation = citations[idx]
          return (
            <span
              key={i}
              title={citation ? `${citation.sourceType}: ${citation.label}` : part}
              className="mx-0.5 cursor-help rounded px-1 py-0.5 text-[10px] font-black text-amber-800 ring-1 ring-amber-300 hover:ring-amber-400/60 dark:text-amber-300 dark:ring-amber-500/30"
            >
              {part}
            </span>
          )
        }
        return <span key={i}>{part}</span>
      })}
    </>
  )
}
