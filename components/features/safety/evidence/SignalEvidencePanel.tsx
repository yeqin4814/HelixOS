"use client"

import { BookMarked, CheckCircle2, HelpCircle, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { type SafetySignalDisplay, type SafetyEvidenceItem } from "../types"

interface SignalEvidencePanelProps {
  signal: SafetySignalDisplay
}

const kindTone: Record<SafetyEvidenceItem["kind"], string> = {
  faers: "border-rose-500/20 bg-rose-500/8",
  literature: "border-sky-500/20 bg-sky-500/8",
  internal: "border-amber-500/20 bg-amber-500/8",
}

const confidenceTone: Record<SafetyEvidenceItem["confidence"], string> = {
  high: "text-emerald-300",
  medium: "text-amber-300",
  low: "text-stone-400",
}

export function SignalEvidencePanel({ signal }: SignalEvidencePanelProps) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-stone-950/72 p-5 shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)] backdrop-blur-xl">
      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.28em] text-stone-500">
        <BookMarked className="h-3.5 w-3.5" />
        Evidence &amp; Provenance
      </div>

      <div className="mt-4 space-y-3">
        {signal.evidence.length === 0 ? (
          <p className="text-sm italic text-stone-600">No evidence items linked to this signal.</p>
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
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-stone-300">{item.kind}</p>
        <p className={cn("text-[10px] font-black uppercase tracking-[0.22em]", confidenceTone[item.confidence])}>
          {item.confidence} confidence
        </p>
      </div>

      {/* Elicit: relevance score bar for literature items */}
      {isLiterature && item.relevanceScore !== undefined && (
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1 flex-1 rounded-full bg-white/10">
            <div
              className="h-1 rounded-full bg-sky-400"
              style={{ width: `${(item.relevanceScore / 5) * 100}%` }}
            />
          </div>
          <span className="text-[10px] font-black text-sky-300">{item.relevanceScore.toFixed(1)}/5</span>
          <span className="pv-ai-label text-[9px] font-black uppercase tracking-[0.18em] text-stone-600">[AI]</span>
        </div>
      )}

      <h3 className="mt-2 font-serif text-lg text-stone-50">{item.title}</h3>
      <p className="mt-2 text-sm leading-6 text-stone-300">{item.detail}</p>

      {/* Elicit: supporting quote for literature items */}
      {isLiterature && item.supportingQuote && (
        <blockquote className="mt-3 rounded-[14px] border-l-2 border-sky-500/40 bg-sky-500/5 px-3 py-2">
          <p className="text-[11px] italic leading-5 text-sky-200">&ldquo;{item.supportingQuote}&rdquo;</p>
          <p className="mt-1 text-[9px] font-black uppercase tracking-[0.18em] text-stone-600">
            exact quote · source paper
          </p>
        </blockquote>
      )}

      <p className="mt-3 text-xs leading-5 text-stone-500">{item.provenance}</p>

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
          : "border-white/10 bg-white/[0.03] text-stone-500 hover:border-white/20 hover:text-stone-300",
      )}
    >
      <Icon className="h-3 w-3" />
      {label}
    </button>
  )
}
