"use client"

import * as React from "react"
import { useProtocolStream, type ProtocolStreamRequest } from "@/lib/hooks/use-protocol-stream"
import type { ProtocolProcessOutput } from "@/lib/agents/protocol/protocol-types"

type Phase = { step: number; label: string }
type ToolCall = { name: string; detail: string }

export function ProtocolAgentPanel({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = React.useState(initialQuery)
  const [pending, setPending] = React.useState<ProtocolStreamRequest | null>(null)
  const [phases, setPhases] = React.useState<Phase[]>([])
  const [trace, setTrace] = React.useState("")
  const [tools, setTools] = React.useState<ToolCall[]>([])
  const [result, setResult] = React.useState<ProtocolProcessOutput | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [running, setRunning] = React.useState(false)

  useProtocolStream(pending, {
    onPhase: (step, label) => setPhases((p) => [...p, { step, label }]),
    onDelta: (token) => setTrace((t) => t + token),
    onToolCall: (name, detail) => setTools((t) => [...t, { name, detail }]),
    onComplete: (output) => {
      setResult(output)
      setRunning(false)
    },
    onError: (message) => {
      setError(message)
      setRunning(false)
    },
  })

  function run() {
    if (!query.trim()) return
    setPhases([])
    setTrace("")
    setTools([])
    setResult(null)
    setError(null)
    setRunning(true)
    setPending({ id: crypto.randomUUID(), query })
  }

  return (
    <div className="flex flex-col gap-4" data-testid="protocol-agent-panel">
      <div className="flex gap-2">
        <textarea
          className="flex-1 rounded-md border border-slate-700 bg-slate-900 p-3 text-sm text-slate-100"
          rows={3}
          placeholder="Describe the protocol to author…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          onClick={run}
          disabled={running || !query.trim()}
        >
          {running ? "Authoring…" : "Author protocol"}
        </button>
      </div>

      {phases.length > 0 && (
        <ol className="space-y-1 text-sm text-slate-300">
          {phases.map((p, i) => (
            <li key={i}>✓ {p.label}</li>
          ))}
        </ol>
      )}

      {tools.length > 0 && (
        <ul className="space-y-1 text-xs text-slate-400">
          {tools.map((t, i) => (
            <li key={i}>⛭ {t.name} — {t.detail}</li>
          ))}
        </ul>
      )}

      {trace && (
        <pre className="whitespace-pre-wrap rounded-md bg-slate-900 p-3 text-xs text-slate-300">{trace}</pre>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}

      {result && (
        <div className="rounded-md border border-slate-700 bg-slate-900 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-100">Draft protocol</span>
            <span className="text-xs text-slate-400">
              Quality {result.qualityScore} · {result.iterations} iteration(s) · {result.methodology ?? "—"}
            </span>
          </div>
          <p className="mb-3 text-xs text-slate-400">{result.picoSummary}</p>
          <pre className="mb-3 whitespace-pre-wrap text-sm text-slate-200">{result.draft}</pre>
          {result.findings.length > 0 && (
            <ul className="space-y-1 text-xs text-amber-300">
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
