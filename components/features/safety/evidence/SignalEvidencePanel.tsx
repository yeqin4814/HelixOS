"use client"

import { BookMarked, CheckCircle2, HelpCircle, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { type SafetySignalDisplay, type SafetyEvidenceItem } from "../types"

interface SignalEvidencePanelProps {
  signal: SafetySignalDisplay
}

const kindTone: Record<SafetyEvidenceItem["kind"], string> = {
  faers: "border-rose-200 bg-rose-50/90 dark:border-rose-500/20 dark:bg-rose-500/8",
  literature: "border-sky-200 bg-sky-50/90 dark:border-sky-500/20 dark:bg-sky-500/8",
  internal: "border-amber-200 bg-amber-50/90 dark:border-amber-500/20 dark:bg-amber-500/8",
}

const confidenceTone: Record<SafetyEvidenceItem["confidence"], string> = {
  high: "text-emerald-700 dark:text-emerald-300",
  medium: "text-amber-700 dark:text-amber-300",
  low: "text-slate-500 dark:text-stone-400",
}

export function SignalEvidencePanel({ signal }: SignalEvidencePanelProps) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white/92 p-5 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)]">
      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.28em] text-slate-400 dark:text-stone-500">
        <BookMarked className="h-3.5 w-3.5" />
        Evidence &amp; Provenance
      </div>

      <div className="mt-4 space-y-3">
        {signal.evidence.length === 0 ? (
          <p className="text-sm italic text-slate-500 dark:text-stone-600">No evidence items linked to this signal.</p>
        ) : (
          signal.evidence.map((item) => (
            <EvidenceCard key={item.id} item={item} />
          ))
        )}
      </div>
    </div>
  )
}

function EvidenceCard({ item }: { item: SafetyEvidenceItem }) {
  const isLiterature = item.kind === "literature"

  return (
    <div className={cn("rounded-[22px] border p-4", kindTone[item.kind])}>
      {/* Header row */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-700 dark:text-stone-300">{item.kind}</p>
        <p className={cn("text-[10px] font-black uppercase tracking-[0.22em]", confidenceTone[item.confidence])}>
          {item.confidence} confidence
        </p>
      </div>

      {/* Elicit: relevance score bar for literature items */}
      {isLiterature && item.relevanceScore !== undefined && (
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1 flex-1 rounded-full bg-sky-100 dark:bg-white/10">
            <div
              className="h-1 rounded-full bg-sky-400"
              style={{ width: `${(item.relevanceScore / 5) * 100}%` }}
            />
          </div>
          <span className="text-[10px] font-black text-sky-700 dark:text-sky-300">{item.relevanceScore.toFixed(1)}/5</span>
          <span className="pv-ai-label text-[9px] font-black uppercase tracking-[0.18em] text-slate-500 dark:text-stone-600">[AI]</span>
        </div>
      )}

      <h3 className="mt-2 font-serif text-lg text-slate-900 dark:text-stone-50">{item.title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-stone-300">{item.detail}</p>

      {/* Elicit: supporting quote for literature items */}
      {isLiterature && item.supportingQuote && (
        <blockquote className="mt-3 rounded-[14px] border-l-2 border-sky-500/40 bg-sky-500/5 px-3 py-2">
          <p className="text-[11px] italic leading-5 text-sky-800 dark:text-sky-200">&ldquo;{item.supportingQuote}&rdquo;</p>
          <p className="mt-1 text-[9px] font-black uppercase tracking-[0.18em] text-slate-500 dark:text-stone-600">
            exact quote · source paper
          </p>
        </blockquote>
      )}

      <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-stone-500">{item.provenance}</p>

      {/* Elicit: literature relevance judgment actions */}
      {isLiterature && (
        <div className="mt-3 flex items-center gap-2">
          <RelevanceButton
            label="Relevant"
            icon={CheckCircle2}
            active={item.reviewerDecision === "accepted"}
            activeClass="border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
          />
          <RelevanceButton
            label="Not Relevant"
            icon={XCircle}
            active={item.reviewerDecision === "rejected"}
            activeClass="border-rose-500/40 bg-rose-500/10 text-rose-300"
          />
          <RelevanceButton
            label="Needs Review"
            icon={HelpCircle}
            active={item.reviewerDecision === "needs_review"}
            activeClass="border-amber-500/40 bg-amber-500/10 text-amber-300"
          />
        </div>
      )}
    </div>
  )
}

function RelevanceButton({
  label,
  icon: Icon,
  active,
  activeClass,
}: {
  label: string
  icon: typeof CheckCircle2
  active: boolean
  activeClass: string
}) {
  return (
    <button
      type="button"
      className={cn(
        "flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.18em] transition-all",
        active
          ? activeClass
          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-800 dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-500 dark:hover:border-white/20 dark:hover:text-stone-300",
      )}
    >
      <Icon className="h-3 w-3" />
      {label}
    </button>
  )
}
