"use client"

import { Bot, EyeOff } from "lucide-react"

import { type SafetyAuditEntry } from "../types"

interface AiAuditPanelProps {
  entries: SafetyAuditEntry[]
  canView: boolean
}

export function AiAuditPanel({ entries, canView }: AiAuditPanelProps) {
  if (!canView) {
    return null
  }

  return (
    <div className="rounded-[28px] border border-slate-200 bg-white/92 p-5 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)]">
      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.28em] text-slate-400 dark:text-stone-500">
        <Bot className="h-3.5 w-3.5" />
        AI Audit
      </div>

      <div className="mt-4 space-y-3">
        {entries.length === 0 ? (
          <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500 dark:border-white/8 dark:bg-white/[0.03] dark:text-stone-500">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">
              <EyeOff className="h-3.5 w-3.5" />
              No AI events
            </div>
            <p className="mt-2">The agent has not emitted logged suggestions or scan events for this signal yet.</p>
          </div>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="rounded-[20px] border border-amber-300 bg-amber-50 p-4 dark:border-amber-500/15 dark:bg-amber-500/8">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-900 dark:text-stone-100">{entry.action}</p>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-stone-500">{entry.timestamp}</p>
              </div>
              <p className="mt-1 text-[10px] font-black uppercase tracking-[0.18em] text-amber-800 dark:text-amber-200">{entry.actor}</p>
              <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-stone-300">{entry.note}</p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}