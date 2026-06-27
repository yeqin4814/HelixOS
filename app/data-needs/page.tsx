"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { ClipboardList, FileText, RefreshCw, Search } from "lucide-react"

import { PageHeader } from "@/components/atomic/page-header"
import { Input } from "@/components/atomic/input"
import { cn } from "@/lib/utils"
import { NeedContractIntakeForm } from "@/components/features/data-needs/need-contract-intake-form"
import type { NeedContract } from "@/packages/domains/contracts/src/schemas"

const STATUS_STYLES: Record<NeedContract["status"], string> = {
  draft: "border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-600 dark:bg-slate-800/40 dark:text-slate-300",
  submitted: "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  approved: "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
  active: "border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300",
  closed: "border-zinc-300 bg-zinc-50 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900/30 dark:text-zinc-400",
}

export default function DataNeedsPage() {
  const [contracts, setContracts] = useState<NeedContract[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState("")

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/contracts/needs")
      const data = await res.json()
      if (res.ok && Array.isArray(data.contracts)) {
        setContracts(data.contracts as NeedContract[])
      }
    } catch {
      // best-effort listing; leave prior list intact
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return contracts
    return contracts.filter(
      (c) =>
        c.decision_intent.toLowerCase().includes(q) ||
        c.stakeholder.toLowerCase().includes(q) ||
        c.status.toLowerCase().includes(q)
    )
  }, [contracts, search])

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] p-8 gap-6 overflow-hidden">
      <PageHeader
        title="Data"
        secondaryTitle="Needs"
        description="Submit and track NeedContracts — testable, policy-checked data requests."
        badge="M6 · Contract-first"
        badgeVariant="indigo"
        icon={ClipboardList}
        size="compact"
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] flex-1 min-h-0">
        {/* Intake form */}
        <div className="rounded-xl border border-border/60 bg-card/40 p-6 overflow-y-auto">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-4 w-4 text-indigo-500" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">New need request</h2>
          </div>
          <NeedContractIntakeForm onSubmitted={refresh} />
        </div>

        {/* Dashboard / list */}
        <div className="rounded-xl border border-border/60 bg-card/40 p-6 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              Request pipeline ({filtered.length})
            </h2>
            <button
              type="button"
              onClick={() => void refresh()}
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Refresh list"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            </button>
          </div>

          <div className="relative mb-3">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search intent, stakeholder, status"
              className="pl-8"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filtered.length === 0 && (
              <p className="text-sm text-muted-foreground py-8 text-center">
                {loading ? "Loading…" : "No NeedContracts yet. Submit one to start the pipeline."}
              </p>
            )}
            {filtered.map((c) => (
              <div key={c.id} className="rounded-lg border border-border/50 bg-background/40 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-foreground leading-snug">{c.decision_intent}</p>
                  <span
                    className={cn(
                      "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                      STATUS_STYLES[c.status]
                    )}
                  >
                    {c.status}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{c.stakeholder}</span>
                  <span className="font-mono">{c.id.slice(0, 8)}</span>
                  <span>{c.policy_envelope.pii_handling}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
