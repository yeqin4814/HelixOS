"use client"

import { Sparkles, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { type AiCitation } from "../types"

interface AiAssessmentCardProps {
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
export function AiAssessmentCard({ text, citations, rationale }: AiAssessmentCardProps) {
  return (
    <div className="rounded-[24px] border border-amber-500/15 bg-[linear-gradient(180deg,rgba(120,53,15,0.18),rgba(28,25,23,0.3))] p-4">
      {/* AI label — pv-ai-label convention */}
      <div className="flex items-center gap-2">
        <span className="pv-ai-label flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.22em] text-amber-300">
          <Sparkles className="h-3 w-3" />
          AI
        </span>
        <span className="text-[10px] font-black uppercase tracking-[0.22em] text-stone-500">
          Preliminary Assessment
        </span>
      </div>

      {/* AI-generated text with inline citation markers */}
      <p className="mt-3 text-sm leading-7 text-stone-200">
        <InlineAssessmentText text={text} citations={citations} />
      </p>

      {/* Citations key */}
      {citations.length > 0 && (
        <div className="mt-3 space-y-1">
          {citations.map((c, i) => (
            <p key={c.id} className="text-[10px] leading-5 text-stone-500">
              <span className="font-black text-stone-400">[{i + 1}]</span>{" "}
              <span className="uppercase tracking-[0.1em]">{c.sourceType.replace(/_/g, " ")}</span>
              {" · "}
              {c.label}
            </p>
          ))}
        </div>
      )}

      {/* Reviewer rationale — human-authored section */}
      <div className="mt-4 rounded-[18px] border border-white/10 bg-stone-950/55 p-4">
        <div className="mb-2 flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.22em] text-stone-300">
            <User className="h-3 w-3" />
            Reviewer
          </span>
          <span className="text-[10px] font-black uppercase tracking-[0.22em] text-stone-500">Rationale</span>
        </div>
        <p
          className={cn(
            "text-sm leading-6",
            rationale ? "text-stone-200" : "italic text-stone-600",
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
              className="mx-0.5 cursor-help rounded px-1 py-0.5 text-[10px] font-black text-amber-300 ring-1 ring-amber-500/30 hover:ring-amber-400/60"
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
