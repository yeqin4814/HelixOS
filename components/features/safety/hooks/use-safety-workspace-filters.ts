"use client"

import { useEffect, useState } from "react"

import { type SafetySignalDisplayState } from "../types"

const FILTER_STORAGE_KEY = "safety-workspace-filters"

export interface SafetyWorkspaceFilters {
  state?: SafetySignalDisplayState
  product?: string
  event?: string
  assignee?: string
  sourcePeriod?: string
  updatedFromImportOnly: boolean
}

function readStoredFilters(): SafetyWorkspaceFilters {
  if (typeof window === "undefined") {
    return { updatedFromImportOnly: false }
  }

  const raw = window.localStorage.getItem(FILTER_STORAGE_KEY)
  if (!raw) {
    return { updatedFromImportOnly: false }
  }

  try {
    const parsed = JSON.parse(raw) as Partial<SafetyWorkspaceFilters>
    return {
      state: parsed.state,
      product: parsed.product,
      event: parsed.event,
      assignee: parsed.assignee,
      sourcePeriod: parsed.sourcePeriod,
      updatedFromImportOnly: Boolean(parsed.updatedFromImportOnly),
    }
  } catch {
    return { updatedFromImportOnly: false }
  }
}

export function useSafetyWorkspaceFilters() {
  const [filters, setFilters] = useState<SafetyWorkspaceFilters>(() => readStoredFilters())

  useEffect(() => {
    window.localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters))
  }, [filters])

  return [filters, setFilters] as const
}
