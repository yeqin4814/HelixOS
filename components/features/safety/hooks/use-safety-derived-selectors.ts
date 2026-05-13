"use client"

import { useMemo } from "react"

import {
  type PipelineStageCount,
  type SafetySignalDisplay,
  computePipelineCounts,
  filterSignals,
} from "../types"
import { type SafetyWorkspaceFilters } from "./use-safety-workspace-filters"

export interface SafetyImportSummaryBanner {
  candidateCount: number
  skippedDuplicateCount: number
  sourceVersion: string
}

export function useSafetyDerivedSelectors(signals: SafetySignalDisplay[], filters: SafetyWorkspaceFilters) {
  const products = useMemo(() => Array.from(new Set(signals.map((signal) => signal.product))).sort(), [signals])
  const events = useMemo(() => Array.from(new Set(signals.map((signal) => signal.event))).sort(), [signals])
  const assignees = useMemo(() => Array.from(new Set(signals.map((signal) => signal.assignee))).sort(), [signals])
  const sourcePeriods = useMemo(
    () => Array.from(new Set(signals.map((signal) => signal.sourcePeriod))).sort(),
    [signals],
  )

  const filteredSignals = useMemo(() => {
    let result = filterSignals(signals, filters.state)
    if (filters.product) result = result.filter((signal) => signal.product === filters.product)
    if (filters.event) result = result.filter((signal) => signal.event === filters.event)
    if (filters.assignee) result = result.filter((signal) => signal.assignee === filters.assignee)
    if (filters.sourcePeriod) result = result.filter((signal) => signal.sourcePeriod === filters.sourcePeriod)
    if (filters.updatedFromImportOnly) result = result.filter((signal) => signal.updatedFromImport)
    return result
  }, [signals, filters])

  const pipelineCounts = useMemo<PipelineStageCount[]>(
    () => computePipelineCounts(signals),
    [signals],
  )

  const importSummary = useMemo<SafetyImportSummaryBanner | null>(() => {
    const latestSourceVersion = signals[0]?.sourceVersion
    if (!latestSourceVersion) return null

    return {
      candidateCount: signals.filter((signal) => signal.state === "candidate").length,
      skippedDuplicateCount: 0,
      sourceVersion: latestSourceVersion,
    }
  }, [signals])

  const openCount = useMemo(
    () => signals.filter((signal) => signal.state === "in_review" || signal.state === "candidate").length,
    [signals],
  )
  const candidateCount = useMemo(
    () => signals.filter((signal) => signal.state === "candidate").length,
    [signals],
  )
  const reportReadyCount = useMemo(
    () =>
      signals.filter(
        (signal) => signal.state === "confirmed" || Boolean(signal.aiAssessment) || Boolean(signal.lastExportArtifact),
      ).length,
    [signals],
  )

  return {
    products,
    events,
    assignees,
    sourcePeriods,
    filteredSignals,
    pipelineCounts,
    importSummary,
    openCount,
    candidateCount,
    reportReadyCount,
  }
}
