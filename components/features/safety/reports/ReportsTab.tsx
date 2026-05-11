"use client"

import { useState } from "react"
import { FileText, Sparkles } from "lucide-react"

import { AiAssessmentCard } from "../signal/AiAssessmentCard"
import {
  buildAiAssessmentStub,
  type SafetySignalDisplay,
} from "../types"

interface ReportsTabProps {
  signal?: SafetySignalDisplay
  canViewAiAudit: boolean
  onGenerateExport?: (signalId: string, format: "PDF" | "DOCX") => void
  exportLoading?: "PDF" | "DOCX" | null
}

export function ReportsTab({ signal, canViewAiAudit, onGenerateExport, exportLoading }: ReportsTabProps) {
  if (!signal) {
    return (
      <section className="rounded-[28px] border border-slate-200 bg-white/92 p-5 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)]">
        <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">Dossier build shell</p>
        <h2 className="mt-3 font-serif text-2xl text-slate-900 dark:text-stone-50">Narrative drafting</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">
          Select a signal in Review & Validate or Discovery to draft a report-ready narrative and export reviewer summaries.
        </p>
        <div className="mt-4 rounded-[20px] border border-amber-200 bg-amber-50/90 p-4 dark:border-amber-400/20 dark:bg-amber-500/10">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-800 dark:text-amber-200">Constraint</p>
          <p className="mt-2 text-sm leading-6 text-amber-900 dark:text-amber-100">
            Reports only becomes active after you select a living case with evidence and rationale worth turning into a traceable output.
          </p>
        </div>
      </section>
    )
  }

  const [buildProfile, setBuildProfile] = useState<"rapid-triage" | "full-dossier" | null>(null)
  const draft = signal.aiAssessment ?? buildAiAssessmentStub(signal)
  const buildConstraints = [
    !signal.rationale ? "Reviewer rationale is still missing from the draft package." : null,
    draft.citations.length === 0 ? "No citations are attached to the current narrative draft." : null,
  ].filter(Boolean) as string[]
  const buildStatus = !buildProfile
    ? "Choose dossier depth"
    : buildConstraints.length === 0
      ? `${buildProfile === "full-dossier" ? "Full dossier" : "Rapid triage"} selected`
      : "Needs rigor checkpoint"
  const reportSections = [
    "Paper sources",
    "Abstract screening",
    "Recommended abstracts",
    "Extraction definition",
    "Extraction results",
  ]
  const narrativeSections = [
    { title: "Abstract", text: draft.text },
    { title: "Safety profile", text: signal.summary },
    { title: "Synthesis", text: signal.rationale ? "Reviewer rationale is captured in the draft card below." : "Reviewer rationale pending." },
    { title: "References", text: `${draft.citations.length} cited source${draft.citations.length === 1 ? "" : "s"} linked in Evidence trace.` },
  ]

  return (
    <section className="space-y-5">
      <div className="rounded-[28px] border border-slate-200 bg-slate-50/92 p-5 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.03] dark:shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">Dossier build shell</p>
            <h2 className="mt-2 font-serif text-2xl text-foreground">Convert the active case into a traceable narrative artifact.</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-stone-400">
              Report is the final-mile surface: keep methods, source state, reviewer rationale, and export actions aligned around one case instead of scattering them across tabs.
            </p>
          </div>
          <div className="rounded-[20px] border border-slate-200 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Build status</p>
            <p className="mt-2 text-sm font-semibold text-foreground">{buildStatus}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">
              {signal.product} / {signal.event}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setBuildProfile("rapid-triage")}
                className={`rounded-full border px-4 py-2 text-[10px] font-black uppercase tracking-[0.18em] transition ${buildProfile === "rapid-triage" ? "border-sky-500 bg-sky-500 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200"}`}
              >
                Rapid triage
              </button>
              <button
                type="button"
                onClick={() => setBuildProfile("full-dossier")}
                className={`rounded-full border px-4 py-2 text-[10px] font-black uppercase tracking-[0.18em] transition ${buildProfile === "full-dossier" ? "border-slate-900 bg-slate-950 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200"}`}
              >
                Full dossier
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onGenerateExport?.(signal.id, "PDF")}
                disabled={Boolean(exportLoading) || !buildProfile}
                className="rounded-full border border-slate-900 bg-slate-950 px-4 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-white transition enabled:hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950 dark:enabled:hover:bg-stone-200"
              >
                {exportLoading === "PDF" ? "Generating PDF..." : "Generate PDF export"}
              </button>
              <button
                type="button"
                onClick={() => onGenerateExport?.(signal.id, "DOCX")}
                disabled={Boolean(exportLoading) || !buildProfile}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition enabled:hover:border-slate-300 enabled:hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:enabled:hover:bg-white/[0.08]"
              >
                {exportLoading === "DOCX" ? "Generating DOCX..." : "Generate DOCX export"}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="flex flex-wrap gap-2">
            {reportSections.map((section) => (
              <span
                key={`build-${section}`}
                className="rounded-full border border-slate-200 bg-white px-3 py-2 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300"
              >
                {section}
              </span>
            ))}
          </div>
          <div className="rounded-[18px] border border-amber-200 bg-amber-50/90 px-4 py-3 dark:border-amber-400/20 dark:bg-amber-500/10">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-800 dark:text-amber-200">Constraints</p>
            <div className="mt-2 space-y-2">
              {buildConstraints.length > 0 ? (
                buildConstraints.map((constraint) => (
                  <p key={constraint} className="text-sm leading-6 text-amber-900 dark:text-amber-100">{constraint}</p>
                ))
              ) : (
                <p className="text-sm leading-6 text-amber-900 dark:text-amber-100">Methods, citations, and rationale are aligned for export.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-[28px] border border-slate-200 bg-white/92 p-5 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 dark:text-stone-500">
              <FileText className="h-3.5 w-3.5" />
              Research report
            </div>
            <h2 className="mt-3 font-serif text-2xl text-slate-900 dark:text-stone-50">AI-assisted narrative drafting</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200"
            >
              Create alert
            </button>
            <button
              type="button"
              className="rounded-full border border-sky-500 bg-sky-500 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-white transition hover:bg-sky-600"
            >
              Share
            </button>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-stone-400">
          Draft narrative content stays citation-visible and reviewer-editable. AI suggestions remain clearly separated from accepted human rationale.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {reportSections.map((section) => (
            <button
              key={section}
              type="button"
              className="rounded-full border border-slate-200 bg-white px-3 py-2 text-left text-xs leading-5 text-slate-600 transition hover:border-sky-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300"
            >
              {section}
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-[24px] border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Report</p>
              <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-stone-50">{signal.product} in {signal.event}</p>
            </div>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-300">
              View only
            </span>
          </div>
        </div>

        <div className="mt-5 rounded-[24px] border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">
            <Sparkles className="h-3.5 w-3.5" />
            Narrative draft
          </div>
          <div className="mt-4">
            <AiAssessmentCard
              heading="Regulatory draft"
              text={draft.text}
              citations={draft.citations}
              rationale={signal.rationale}
            />
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {narrativeSections.map((section) => (
            <div key={section.title} className="rounded-[20px] border border-slate-200 bg-white/80 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">{section.title}</p>
              <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-stone-300">{section.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onGenerateExport?.(signal.id, "PDF")}
            disabled={Boolean(exportLoading) || !buildProfile}
            className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-800 transition enabled:hover:bg-emerald-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-100 dark:enabled:hover:bg-emerald-500/16 dark:disabled:border-white/10 dark:disabled:bg-white/[0.03] dark:disabled:text-stone-500"
          >
            {exportLoading === "PDF" ? "Generating PDF..." : "Generate PDF export"}
          </button>
          <button
            type="button"
            onClick={() => onGenerateExport?.(signal.id, "DOCX")}
            disabled={Boolean(exportLoading) || !buildProfile}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition enabled:hover:border-slate-300 enabled:hover:bg-slate-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:enabled:hover:border-white/20 dark:enabled:hover:bg-white/[0.08] dark:disabled:border-white/10 dark:disabled:bg-white/[0.03] dark:disabled:text-stone-500"
          >
            {exportLoading === "DOCX" ? "Generating DOCX..." : "Generate DOCX export"}
          </button>
          {canViewAiAudit ? (
            <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
              AI audit available
            </span>
          ) : null}
        </div>
      </div>
    </section>
  )
}