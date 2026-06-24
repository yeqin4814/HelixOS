"use client"

import * as React from "react"
import { useProtocolStream, type ProtocolStreamRequest } from "@/lib/hooks/use-protocol-stream"
import type { ProtocolProcessOutput } from "@/lib/agents/protocol/protocol-types"
import { LIFECYCLE_LABELS, type LifecycleState } from "@helix/protocol"
import {
  buildApprovalTurn,
  isApprovalIntent,
  type ApprovalActionType,
  type ApprovalCard,
} from "./approval/approval-turn"

type Phase = { step: number; label: string }
type ToolCall = { name: string; detail: string }

function ApprovalCardView({
  card,
  onAction,
}: {
  card: ApprovalCard
  onAction?: (actionType: ApprovalActionType) => void
}) {
  return (
    <div className="rounded-md border border-indigo-200/70 bg-indigo-50/60 p-3 dark:border-indigo-500/30 dark:bg-indigo-500/10">
      <div className="text-xs font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
        {card.title}
      </div>
      <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-200">
        {card.lines.map((line) => (
          <li key={line}>• {line}</li>
        ))}
      </ul>
      {card.disclaimer && (
        <p className="mt-2 text-[11px] text-indigo-700/80 dark:text-indigo-300/90">
          {card.disclaimer}
        </p>
      )}
      {card.actions && card.actions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {card.actions.map((action) => (
            <button
              key={action.type}
              type="button"
              disabled={action.disabled}
              onClick={() => onAction?.(action.type)}
              className="inline-flex min-h-[36px] items-center rounded-md border border-indigo-300/70 px-2.5 py-1 text-[11px] font-medium text-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-indigo-400/30 dark:text-indigo-200"
              title="Action wiring arrives in Slice 2"
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function ProtocolAgentPanel({
  initialQuery = "",
  onApprovalAction,
}: {
  initialQuery?: string
  onApprovalAction?: (event: { type: ApprovalActionType; query: string }) => void
}) {
  const [query, setQuery] = React.useState(initialQuery)
  const [pending, setPending] = React.useState<ProtocolStreamRequest | null>(null)
  const [phases, setPhases] = React.useState<Phase[]>([])
  const [trace, setTrace] = React.useState("")
  const [tools, setTools] = React.useState<ToolCall[]>([])
  const [result, setResult] = React.useState<ProtocolProcessOutput | null>(null)
  const [lifecycle, setLifecycle] = React.useState<LifecycleState | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [running, setRunning] = React.useState(false)

  useProtocolStream(pending, {
    onPhase: (step, label) => setPhases((p) => [...p, { step, label }]),
    onDelta: (token) => setTrace((t) => t + token),
    onToolCall: (name, detail) => setTools((t) => [...t, { name, detail }]),
    onComplete: (output) => {
      setResult(output)
      setLifecycle(output.lifecycle)
      setRunning(false)
    },
    onError: (message) => {
      setError(message)
      setRunning(false)
    },
  })

  const run = React.useCallback((q: string) => {
    if (!q.trim()) return
    setPhases([])
    setTrace("")
    setTools([])
    setResult(null)
    setLifecycle(null)
    setError(null)
    setRunning(true)
    setPending({ id: crypto.randomUUID(), query: q })
  }, [])

  // Auto-run once when the launcher hands off a pre-filled intent (suggestion
  // chip / "Protocol Agent →"), so intent selection starts the stream — parity
  // with the Quality launcher's startQualityRun behavior.
  const autoRanRef = React.useRef(false)
  React.useEffect(() => {
    if (!autoRanRef.current && initialQuery.trim()) {
      autoRanRef.current = true
      run(initialQuery)
    }
  }, [initialQuery, run])

  const approvalIntentActive = isApprovalIntent(query)
  const approvalTurn = approvalIntentActive
    ? buildApprovalTurn({
        query,
        running,
        lifecycle,
        phaseCount: phases.length,
        toolCount: tools.length,
      })
    : null

  return (
    <div className="flex flex-col gap-4" data-testid="protocol-agent-panel">
      <div className="flex items-start gap-2">
        <label htmlFor="protocol-agent-query" className="sr-only">
          Protocol authoring intent
        </label>
        <textarea
          id="protocol-agent-query"
          className="flex-1 rounded-md border border-slate-200 bg-white p-3 text-sm text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          rows={3}
          placeholder="Describe the protocol to author…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              run(query)
            }
          }}
        />
        <button
          type="button"
          className="inline-flex min-h-[44px] items-center rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-slate-900"
          onClick={() => run(query)}
          disabled={running || !query.trim()}
        >
          {running ? "Authoring…" : "Author protocol"}
        </button>
      </div>

      {phases.length > 0 && (
        <ol className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
          {phases.map((p) => (
            <li key={`${p.step}-${p.label}`}>✓ {p.label}</li>
          ))}
        </ol>
      )}

      {tools.length > 0 && (
        <ul className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
          {tools.map((t, i) => (
            <li key={`${i}-${t.name}`}>⛭ {t.name} — {t.detail}</li>
          ))}
        </ul>
      )}

      {approvalTurn && (
        <section className="space-y-2" data-testid="protocol-approval-cards">
          <div className="rounded-md border border-indigo-200 bg-white p-3 dark:border-indigo-500/30 dark:bg-slate-900">
            <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              Approval Workflow (Scaffold)
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{approvalTurn.summary}</p>
          </div>
          {approvalTurn.cards.map((card) => (
            <ApprovalCardView
              key={card.id}
              card={card}
              onAction={(type) => onApprovalAction?.({ type, query: query.trim() })}
            />
          ))}
        </section>
      )}

      {trace && !result && (
        <pre className="whitespace-pre-wrap rounded-md bg-slate-100 p-3 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-300">{trace}</pre>
      )}

      {error && (
        <div className="rounded-md border border-rose-500/30 bg-rose-50 p-3 dark:bg-rose-500/10" role="alert">
          <p className="text-sm text-rose-700 dark:text-rose-300">{error}</p>
        </div>
      )}

      {result && (
        <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">Draft protocol</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Quality {result.qualityScore} · {result.iterations} iteration(s) · {result.methodology ?? "—"}
            </span>
          </div>
          {lifecycle && (
            <div className="mb-3 flex items-center gap-2">
              <span
                className="rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ring-slate-300 text-slate-700 dark:text-slate-200 dark:ring-slate-600"
                data-testid="lifecycle-pill"
              >
                {LIFECYCLE_LABELS[lifecycle]}
              </span>
            </div>
          )}
          <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">{result.picoSummary}</p>
          <pre className="mb-3 whitespace-pre-wrap text-sm text-slate-800 dark:text-slate-200">{result.draft}</pre>
          {result.findings.length > 0 && (
            <ul className="space-y-1 text-xs text-amber-700 dark:text-amber-300">
              {result.findings.map((f, i) => (
                <li key={i}>• {f}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
