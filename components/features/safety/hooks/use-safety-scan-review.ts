"use client"

import { useCallback, useState } from "react"

import { type SafetyScanReviewItem, type SafetySignalDisplay } from "../types"
import { type SafetyWorkspaceTab } from "../layout/use-safety-workspace-state"

interface UseSafetyScanReviewArgs {
  signals: SafetySignalDisplay[]
  refreshSignals: () => Promise<SafetySignalDisplay[]>
  setActiveTab: (tab: SafetyWorkspaceTab, signalIdOverride?: string | null) => void
  setRightPanelMode: (mode: "detail" | "agent") => void
}

export function useSafetyScanReview({
  signals,
  refreshSignals,
  setActiveTab,
  setRightPanelMode,
}: UseSafetyScanReviewArgs) {
  const [scanReviewItems, setScanReviewItems] = useState<SafetyScanReviewItem[]>([])

  const stageScanReviewItem = useCallback(
    async (item: SafetyScanReviewItem) => {
      const refreshedSignals = await refreshSignals().catch(() => signals)
      const matchingSignal = refreshedSignals.find(
        (signal) => signal.product === item.product && signal.event === item.event,
      )

      setScanReviewItems((currentItems) => {
        const nextItems = currentItems.filter((currentItem) => currentItem.id !== item.id)
        if (matchingSignal) {
          return nextItems
        }

        return [item, ...nextItems]
      })

      setActiveTab("review", matchingSignal?.id ?? null)
      setRightPanelMode("detail")
    },
    [refreshSignals, setActiveTab, setRightPanelMode, signals],
  )

  const dismissScanReviewItem = useCallback((itemId: string) => {
    setScanReviewItems((currentItems) => currentItems.filter((item) => item.id !== itemId))
  }, [])

  const openScanReviewItem = useCallback(
    (item: SafetyScanReviewItem) => {
      const matchingSignal = signals.find(
        (signal) => signal.product === item.product && signal.event === item.event,
      )

      setActiveTab("review", matchingSignal?.id ?? null)
      setRightPanelMode("detail")

      if (matchingSignal) {
        setScanReviewItems((currentItems) =>
          currentItems.filter((currentItem) => currentItem.id !== item.id),
        )
      }
    },
    [setActiveTab, setRightPanelMode, signals],
  )

  return {
    scanReviewItems,
    stageScanReviewItem,
    dismissScanReviewItem,
    openScanReviewItem,
  }
}
