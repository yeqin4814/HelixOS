"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, Bot, User2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { type SafetyAuditEntry } from "../types"

interface SignalAuditPanelProps {
  signalId: string
  fallbackTimeline?: SafetyAuditEntry[]
}

export function SignalAuditPanel({ signalId, fallbackTimeline = [] }: SignalAuditPanelProps) {
  const [entries, setEntries] = useState<SafetyAuditEntry[]>(fallbackTimeline.filter((entry) => entry.source !== "ai"))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    fetch(`/api/safety/audit?signalId=${encodeURIComponent(signalId)}`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { events?: SafetyAuditEntry[] } | null) => {
        if (cancelled) return
        if (data?.events && data.events.length > 0) {
          setEntries(data.events.filter((entry) => entry.source !== "ai"))
        } else {
          setEntries(fallbackTimeline.filter((entry) => entry.source !== "ai"))
        }
      })
      .catch(() => {
        if (!cancelled) setEntries(fallbackTimeline.filter((entry) => entry.source !== "ai"))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [signalId, fallbackTimeline])

  return (
    <div className="rounded-[28px] border border-slate-200 bg-white/92 p-5 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)]">
      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.28em] text-slate-400 dark:text-stone-500">
        <AlertTriangle className="h-3.5 w-3.5" />
        Activity &amp; Provenance
      </div>

      {loading ? (
        <div className="mt-4 space-y-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-[20px] border border-slate-200 bg-slate-50 dark:border-white/5 dark:bg-white/[0.02]"
            />
          ))}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {entries.length === 0 ? (
            <p className="text-sm italic text-slate-500 dark:text-stone-600">No audit events recorded for this signal.</p>
          ) : (
            entries.map((entry) => (
              <AuditEntry key={entry.id} entry={entry} />
            ))
          )}
        </div>
      )}
    </div>
  )
}

function AuditEntry({ entry }: { entry: SafetyAuditEntry }) {
  const isAi = entry.source === "ai"
  return (
    <div className="rounded-[22px] border border-slate-200 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.03]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-black text-slate-900 dark:text-stone-100">{entry.action}</p>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-stone-500">{entry.timestamp}</p>
      </div>
      <div className="mt-1 flex items-center gap-2">
        {isAi ? (
          <span className="pv-ai-label flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/8 px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.18em] text-amber-300">
            <Bot className="h-2.5 w-2.5" />
            AI
          </span>
        ) : (
          <span className="flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.18em] text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-400">
            <User2 className="h-2.5 w-2.5" />
            Human
          </span>
        )}
        <p className={cn("text-[10px] font-black uppercase tracking-[0.16em]", isAi ? "text-amber-800 dark:text-amber-200" : "text-slate-700 dark:text-stone-300")}>
          {entry.actor}
        </p>
      </div>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-stone-400">{entry.note}</p>
    </div>
  )
}
