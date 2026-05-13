"use client"

import { useCallback, useContext, useState } from "react"

import { ToastContext } from "@/components/atomic/toast"

import { type SafetyScanReviewItem, type SafetySignalDisplay } from "../types"
import { type SafetyWorkspaceTab } from "../layout/use-safety-workspace-state"

type ToastInput = { type: "success" | "error" | "info"; title: string; description?: string }

function useOptionalToast(): (toast: ToastInput) => void {
  const ctx = useContext(ToastContext)
  return ctx?.showToast ?? (() => {})
}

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
  const showToast = useOptionalToast()

  const stageScanReviewItem = useCallback(
    async (item: SafetyScanReviewItem) => {
      const refreshedSignals = await refreshSignals().catch(() => signals)
      const matchingSignal = refreshedSignals.find(
        (signal) => signal.product === item.product && signal.event === item.event,
      )

      let stagedCount = 0
      setScanReviewItems((currentItems) => {
        const nextItems = currentItems.filter((currentItem) => currentItem.id !== item.id)
        const finalItems = matchingSignal ? nextItems : [item, ...nextItems]
        stagedCount = finalItems.length
        return finalItems
      })

      if (matchingSignal) {
        showToast({
          type: "success",
          title: `${item.product} / ${item.event} added to Review`,
          description: "Open the Review workflow to triage the matched signal.",
        })
      } else {
        showToast({
          type: "info",
          title: `${item.product} / ${item.event} staged for Review`,
          description:
            stagedCount === 1
              ? "1 item staged. Open the Review workflow when ready to triage."
              : `${stagedCount} items staged. Open the Review workflow when ready to triage.`,
        })
      }
    },
    [refreshSignals, showToast, signals],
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
