"use client"

import { useEffect, useMemo } from "react"

import {
  type SafetySignalDetailApiResponse,
  mergeSignalDetail,
} from "@/lib/safety/display-adapters"

import { type SafetySignalDisplay } from "../types"
import { type SafetyWorkspaceTab } from "../layout/use-safety-workspace-state"

interface UseSafetySignalSelectionArgs {
  activeTab: SafetyWorkspaceTab
  activeSignalId: string | null
  signals: SafetySignalDisplay[]
  filteredSignals: SafetySignalDisplay[]
  scanReviewItemsCount: number
  setSignals: React.Dispatch<React.SetStateAction<SafetySignalDisplay[]>>
  selectSignal: (signalId: string) => void
}

export function useSafetySignalSelection({
  activeTab,
  activeSignalId,
  signals,
  filteredSignals,
  scanReviewItemsCount,
  setSignals,
  selectSignal,
}: UseSafetySignalSelectionArgs) {
  const selectedSignal = useMemo(() => {
    if (activeSignalId) {
      return (
        signals.find((signal) => signal.id === activeSignalId) ??
        filteredSignals.find((signal) => signal.id === activeSignalId)
      )
    }

    if (activeTab === "discovery") {
      return undefined
    }

    if (activeTab === "review" && scanReviewItemsCount > 0) {
      return undefined
    }

    return filteredSignals[0] ?? signals[0]
  }, [activeSignalId, activeTab, filteredSignals, scanReviewItemsCount, signals])

  useEffect(() => {
    if (activeTab === "discovery") {
      return
    }

    if (selectedSignal && selectedSignal.id !== activeSignalId) {
      selectSignal(selectedSignal.id)
    }
  }, [activeSignalId, activeTab, selectSignal, selectedSignal])

  useEffect(() => {
    if (!activeSignalId) {
      return
    }

    let cancelled = false

    fetch(`/api/safety/signals/${activeSignalId}`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((detail: SafetySignalDetailApiResponse | null) => {
        if (cancelled || !detail?.signal) {
          return
        }

        setSignals((currentSignals) =>
          currentSignals.map((signal) =>
            signal.id === activeSignalId ? mergeSignalDetail(signal, detail) : signal,
          ),
        )
      })
      .catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [activeSignalId, setSignals])

  useEffect(() => {
    if (!selectedSignal || activeTab === "discovery" || selectedSignal.faersAnalysis) {
      return
    }

    let cancelled = false
    const now = new Date()
    const start = new Date(now)
    start.setMonth(start.getMonth() - 3)
    const params = new URLSearchParams({
      drug: selectedSignal.product,
      from: start.toISOString().slice(0, 10).replace(/-/g, ""),
      to: now.toISOString().slice(0, 10).replace(/-/g, ""),
    })

    fetch(`/api/safety/faers-signals?${params.toString()}`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SafetySignalDisplay["faersAnalysis"] | null) => {
        if (cancelled || !data) {
          return
        }

        setSignals((currentSignals) =>
          currentSignals.map((signal) =>
            signal.id === selectedSignal.id
              ? {
                  ...signal,
                  faersAnalysis: data,
                }
              : signal,
          ),
        )
      })
      .catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [activeTab, selectedSignal, setSignals])

  return selectedSignal
}
