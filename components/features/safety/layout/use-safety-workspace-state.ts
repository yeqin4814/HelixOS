"use client"

import { usePathname, useRouter, useSearchParams, type ReadonlyURLSearchParams } from "next/navigation"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { type DiscoveryLauncherKey } from "../discovery/DiscoveryTab"

export type SafetyWorkspaceTab = "discovery" | "review" | "reports"
export type SafetyWorkspaceRightPanelMode = "detail" | "agent"

const VALID_TABS: SafetyWorkspaceTab[] = ["discovery", "review", "reports"]
const VALID_LAUNCHERS: DiscoveryLauncherKey[] = [
  "discovery",
  "review",
  "report",
  "find-papers",
  "chat-with-papers",
  "extract-data",
]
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
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const deepLinkedSignalId = readSignalIdFromSearchParams(searchParams)
  const rawUrlTab = searchParams.get("tab")
  const isLegacyReviewUrl = rawUrlTab === "review"
  const urlTab = useMemo<SafetyWorkspaceTab>(
    () => (isLegacyReviewUrl ? "discovery" : normalizeSafetyWorkspaceTab(rawUrlTab)),
    [isLegacyReviewUrl, rawUrlTab],
  )
  const urlLauncher = useMemo<DiscoveryLauncherKey | undefined>(
    () => {
      const raw = searchParams.get("launcher")
      if (raw && VALID_LAUNCHERS.includes(raw as DiscoveryLauncherKey)) {
        return raw as DiscoveryLauncherKey
      }
      // Legacy ?tab=review → force review launcher.
      if (isLegacyReviewUrl) return "review"
      return undefined
    },
    [isLegacyReviewUrl, searchParams],
  )
  const [activeSignalId, setActiveSignalIdState] = useState<string | undefined>(() => deepLinkedSignalId ?? readStoredActiveSignalId() ?? initialSignalId)
  const [activeTab, setActiveTabState] = useState<SafetyWorkspaceTab>(urlTab)
  const [discoveryLauncher, setDiscoveryLauncherState] = useState<DiscoveryLauncherKey>(urlLauncher ?? "discovery")
  const [rightPanelMode, setRightPanelMode] = useState<SafetyWorkspaceRightPanelMode>("detail")

  useEffect(() => {
    setActiveTabState(urlTab)
  }, [urlTab])

  useEffect(() => {
    if (urlLauncher) {
      setDiscoveryLauncherState(urlLauncher)
    }
  }, [urlLauncher])

  // Migrate legacy ?tab=review URLs to ?tab=discovery&launcher=review (one-shot).
  const legacyRedirectFiredRef = useRef(false)
  useEffect(() => {
    if (!isLegacyReviewUrl || legacyRedirectFiredRef.current) return
    legacyRedirectFiredRef.current = true
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", "discovery")
    params.set("launcher", "review")
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }, [isLegacyReviewUrl, pathname, router, searchParams])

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

    const frame = window.requestAnimationFrame(() => {
      setActiveSignalIdState(deepLinkedSignalId)
      setRightPanelMode("detail")
    })

    return () => {
      window.cancelAnimationFrame(frame)
    }
  }, [deepLinkedSignalId])

  const setActiveTab = (nextTab: SafetyWorkspaceTab, signalIdOverride?: string | null) => {
    const nextSignalId = signalIdOverride === undefined ? activeSignalId : signalIdOverride ?? undefined

    setActiveTabState(nextTab)
    if (signalIdOverride !== undefined) {
      setActiveSignalIdState(nextSignalId)
    }
    writeStoredSafetyWorkspaceTab(nextTab)
    if (nextSignalId && nextTab !== "discovery") {
      writeStoredCaseStage(nextSignalId, nextTab)
    }
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", nextTab)
    if (nextSignalId) {
      params.set("signalId", nextSignalId)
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

    setActiveTabState(nextTab)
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

  const setDiscoveryLauncher = useCallback(
    (next: DiscoveryLauncherKey) => {
      setDiscoveryLauncherState(next)
      const params = new URLSearchParams(searchParams.toString())
      if (next === "discovery") {
        params.delete("launcher")
      } else {
        params.set("launcher", next)
      }
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [pathname, router, searchParams],
  )

  const openReview = useCallback(
    (signalId?: string) => {
      const nextSignalId = signalId ?? activeSignalId
      setActiveTabState("discovery")
      setDiscoveryLauncherState("review")
      if (signalId !== undefined) {
        setActiveSignalIdState(nextSignalId)
      }
      writeStoredSafetyWorkspaceTab("discovery")
      const params = new URLSearchParams(searchParams.toString())
      params.set("tab", "discovery")
      params.set("launcher", "review")
      if (nextSignalId) {
        params.set("signalId", nextSignalId)
      } else {
        params.delete("signalId")
      }
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [activeSignalId, pathname, router, searchParams],
  )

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
    discoveryLauncher,
    setDiscoveryLauncher,
    openReview,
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