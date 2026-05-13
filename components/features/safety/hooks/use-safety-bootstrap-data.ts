"use client"

import { useEffect, useState } from "react"

import {
  type SafetyConfigSnapshot,
  type SafetyDiagnosticsSnapshot,
} from "../admin/PilotHardeningPanel"

export interface SafetyMonitoredProductSnapshot {
  id: string
  name: string
  activeIngredient?: string
  status: string
}

export function useSafetyBootstrapData() {
  const [configSnapshot, setConfigSnapshot] = useState<SafetyConfigSnapshot | null>(null)
  const [monitoredProducts, setMonitoredProducts] = useState<SafetyMonitoredProductSnapshot[]>([])
  const [diagnosticsSnapshot, setDiagnosticsSnapshot] = useState<SafetyDiagnosticsSnapshot | null>(null)

  useEffect(() => {
    let cancelled = false

    fetch("/api/safety/config", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: SafetyMonitoredProductSnapshot[]; events?: unknown[]; rules?: Array<{ cadence?: string }> } | null) => {
        if (cancelled || !data) return
        const cadence = data.rules?.[0]?.cadence ?? "manual"
        setConfigSnapshot({
          productCount: data.products?.length ?? 0,
          eventCount: data.events?.length ?? 0,
          cadenceSummary: `${cadence} cadence`,
        })
        setMonitoredProducts(data.products ?? [])
      })
      .catch(() => undefined)

    fetch("/api/safety/diagnostics", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<SafetyDiagnosticsSnapshot> | null) => {
        if (cancelled || !data) return
        setDiagnosticsSnapshot({
          failedImports: data.failedImports ?? [],
          extractionFailures: data.extractionFailures ?? [],
          citationGaps: data.citationGaps ?? [],
        })
      })
      .catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [])

  return { configSnapshot, monitoredProducts, setMonitoredProducts, diagnosticsSnapshot }
}
