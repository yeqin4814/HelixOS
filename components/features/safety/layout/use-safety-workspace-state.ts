"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

export type SafetyWorkspaceTab = "discovery" | "review" | "reports"
export type SafetyWorkspaceRightPanelMode = "detail" | "agent"

const VALID_TABS: SafetyWorkspaceTab[] = ["discovery", "review", "reports"]
const LAST_TAB_STORAGE_KEY = "safety-workspace-last-tab"
const LAST_SIGNAL_STORAGE_KEY = "safety-workspace-last-signal"
const CASE_STAGE_STORAGE_KEY = "safety-workspace-case-stage-map"

export function normalizeSafetyWorkspaceTab(value: string | null | undefined): SafetyWorkspaceTab {
  if (value && VALID_TABS.includes(value as SafetyWorkspaceTab)) {
    return value as SafetyWorkspaceTab
  }

  const storedTab = readStoredSafetyWorkspaceTab()
  if (storedTab) {
    return storedTab
  }

  return "discovery"
}

export function useSafetyWorkspaceState(initialSignalId?: string) {
  const { searchParams, router, pathname } = useOptionalNavigation()
  const deepLinkedSignalId = readSignalIdFromSearchParams(searchParams)
  const [activeSignalId, setActiveSignalIdState] = useState<string | undefined>(() => deepLinkedSignalId ?? readStoredActiveSignalId() ?? initialSignalId)
  const [rightPanelMode, setRightPanelMode] = useState<SafetyWorkspaceRightPanelMode>("detail")

  const activeTab = useMemo(
    () => normalizeSafetyWorkspaceTab(searchParams.get("tab")),
    [searchParams],
  )

  useEffect(() => {
    writeStoredSafetyWorkspaceTab(activeTab)
  }, [activeTab])

  useEffect(() => {
    if (!activeSignalId || activeTab === "discovery") {
      return
    }

    writeStoredCaseStage(activeSignalId, activeTab)
  }, [activeSignalId, activeTab])

  useEffect(() => {
    writeStoredActiveSignalId(activeSignalId)
  }, [activeSignalId])

  useEffect(() => {
    if (!deepLinkedSignalId) {
      return
    }

    setActiveSignalIdState(deepLinkedSignalId)
    setRightPanelMode("detail")
  }, [deepLinkedSignalId])

  const setActiveTab = (nextTab: SafetyWorkspaceTab) => {
    writeStoredSafetyWorkspaceTab(nextTab)
    if (activeSignalId && nextTab !== "discovery") {
      writeStoredCaseStage(activeSignalId, nextTab)
    }
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", nextTab)
    if (activeSignalId) {
      params.set("signalId", activeSignalId)
    } else {
      params.delete("signalId")
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const selectSignal = (signalId: string) => {
    setActiveSignalIdState(signalId)
    setRightPanelMode("detail")
  }

  const openSignalCase = (signalId: string, fallbackTab?: SafetyWorkspaceTab) => {
    const nextTab = readStoredCaseStage(signalId) ?? fallbackTab

    setActiveSignalIdState(signalId)
    setRightPanelMode("detail")

    if (!nextTab) {
      return
    }

    writeStoredSafetyWorkspaceTab(nextTab)
    writeStoredCaseStage(signalId, nextTab)
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", nextTab)
    params.set("signalId", signalId)
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const releaseSignal = () => {
    setActiveSignalIdState(undefined)
    const params = new URLSearchParams(searchParams.toString())
    params.delete("signalId")
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const setActiveSignalId = (signalId: string | undefined) => {
    setActiveSignalIdState(signalId)
  }

  return {
    activeTab,
    setActiveTab,
    activeSignalId,
    setActiveSignalId,
    selectSignal,
    openSignalCase,
    releaseSignal,
    rightPanelMode,
    setRightPanelMode,
  }
}

function readStoredSafetyWorkspaceTab(): SafetyWorkspaceTab | undefined {
  if (typeof window === "undefined") {
    return undefined
  }

  try {
    const storedValue = window.sessionStorage.getItem(LAST_TAB_STORAGE_KEY)
    if (storedValue && VALID_TABS.includes(storedValue as SafetyWorkspaceTab)) {
      return storedValue as SafetyWorkspaceTab
    }
  } catch {
    return undefined
  }

  return undefined
}

function writeStoredSafetyWorkspaceTab(tab: SafetyWorkspaceTab) {
  if (typeof window === "undefined") {
    return
  }

  try {
    window.sessionStorage.setItem(LAST_TAB_STORAGE_KEY, tab)
  } catch {
    return
  }
}

function readStoredActiveSignalId(): string | undefined {
  if (typeof window === "undefined") {
    return undefined
  }

  try {
    return window.sessionStorage.getItem(LAST_SIGNAL_STORAGE_KEY) ?? undefined
  } catch {
    return undefined
  }
}

function writeStoredActiveSignalId(signalId: string | undefined) {
  if (typeof window === "undefined") {
    return
  }

  try {
    if (signalId) {
      window.sessionStorage.setItem(LAST_SIGNAL_STORAGE_KEY, signalId)
      return
    }

    window.sessionStorage.removeItem(LAST_SIGNAL_STORAGE_KEY)
  } catch {
    return
  }
}

function readSignalIdFromSearchParams(searchParams: URLSearchParams | ReadonlyURLSearchParams): string | undefined {
  const signalId = searchParams.get("signalId")?.trim()
  return signalId ? signalId : undefined
}

function readStoredCaseStage(signalId: string): SafetyWorkspaceTab | undefined {
  if (typeof window === "undefined") {
    return undefined
  }

  try {
    const raw = window.sessionStorage.getItem(CASE_STAGE_STORAGE_KEY)
    if (!raw) {
      return undefined
    }

    const parsed = JSON.parse(raw) as Record<string, string>
    const storedTab = parsed[signalId]
    if (storedTab && VALID_TABS.includes(storedTab as SafetyWorkspaceTab) && storedTab !== "discovery") {
      return storedTab as SafetyWorkspaceTab
    }
  } catch {
    return undefined
  }

  return undefined
}

function writeStoredCaseStage(signalId: string, tab: SafetyWorkspaceTab) {
  if (typeof window === "undefined") {
    return
  }

  try {
    const raw = window.sessionStorage.getItem(CASE_STAGE_STORAGE_KEY)
    const parsed = raw ? (JSON.parse(raw) as Record<string, string>) : {}
    parsed[signalId] = tab
    window.sessionStorage.setItem(CASE_STAGE_STORAGE_KEY, JSON.stringify(parsed))
  } catch {
    return
  }
}

function useOptionalNavigation() {
  try {
    return {
      searchParams: useSearchParams(),
      router: useRouter(),
      pathname: usePathname(),
    }
  } catch {
    return {
      searchParams: new URLSearchParams(),
      router: { replace: () => undefined },
      pathname: "/safety",
    }
  }
}