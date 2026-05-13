import { ShieldAlert } from "lucide-react"

export interface SafetyConfigSnapshot {
  productCount: number
  eventCount: number
  cadenceSummary: string
}

export interface SafetyDiagnosticsSnapshot {
  failedImports: Array<{ importId?: string; reason: string }>
  extractionFailures: Array<{ signalId?: string; reason: string }>
  citationGaps: Array<{ signalId?: string; reason: string }>
}

interface PilotHardeningPanelProps {
  configSnapshot: SafetyConfigSnapshot | null
  diagnosticsSnapshot: SafetyDiagnosticsSnapshot | null
}

export function PilotHardeningPanel({ configSnapshot, diagnosticsSnapshot }: PilotHardeningPanelProps) {
  const failedImports = diagnosticsSnapshot?.failedImports ?? []
  const extractionFailures = diagnosticsSnapshot?.extractionFailures ?? []
  const citationGaps = diagnosticsSnapshot?.citationGaps ?? []

  return (
    <div className="rounded-[28px] border border-slate-200 bg-white/92 p-5 shadow-premium backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/72 dark:shadow-[0_28px_90px_-50px_rgba(0,0,0,0.9)]">
      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.28em] text-slate-400 dark:text-stone-500">
        <ShieldAlert className="h-3.5 w-3.5" />
        Pilot Readiness
      </div>

      <div className="mt-4 rounded-[20px] border border-slate-200 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.03]">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Configuration</p>
        <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-stone-100">{configSnapshot?.cadenceSummary ?? "Loading cadence..."}</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-stone-400">
          {configSnapshot ? `${configSnapshot.productCount} products · ${configSnapshot.eventCount} events` : "Loading monitored products and events..."}
        </p>
      </div>

      <div className="mt-4 rounded-[20px] border border-slate-200 bg-slate-50 p-4 dark:border-white/8 dark:bg-white/[0.03]">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400 dark:text-stone-500">Diagnostics</p>
        <div className="mt-3 space-y-2 text-sm text-slate-700 dark:text-stone-300">
          {diagnosticsSnapshot ? (
            <>
              {failedImports.map((item, index) => (
                <p key={`failed-import-${index}`}>{item.reason}</p>
              ))}
              {extractionFailures.map((item, index) => (
                <p key={`extraction-${index}`}>{item.reason}</p>
              ))}
              {citationGaps.map((item, index) => (
                <p key={`citation-${index}`}>{item.reason}</p>
              ))}
              {failedImports.length === 0 && extractionFailures.length === 0 && citationGaps.length === 0 ? (
                <p className="text-slate-500 dark:text-stone-500">No active pilot diagnostics.</p>
              ) : null}
            </>
          ) : (
            <p className="text-slate-500 dark:text-stone-500">Loading pilot diagnostics...</p>
          )}
        </div>
      </div>
    </div>
  )
}
