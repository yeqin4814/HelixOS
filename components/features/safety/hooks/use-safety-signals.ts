"use client"

import { useEffect, useState } from "react"

import { fromApi, type SafetySignalApiRecord } from "@/lib/safety/display-adapters"

import { type SafetySignalDisplay } from "../types"

export function useSafetySignals() {
  const [signals, setSignals] = useState<SafetySignalDisplay[]>([])
  const [dataSource, setDataSource] = useState<"mock" | "api">("api")

  const refreshSignals = async () => {
    const res = await fetch("/api/safety/signals", { credentials: "include" })
    if (!res.ok) {
      throw new Error(`Failed to load safety signals (${res.status})`)
    }

    const data = (await res.json()) as { signals?: SafetySignalApiRecord[] }
    if (Array.isArray(data.signals)) {
      const nextSignals = data.signals.map(fromApi)
      setSignals(nextSignals)
      setDataSource("api")
      return nextSignals
    }

    return [] as SafetySignalDisplay[]
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void refreshSignals()
        .catch(() => undefined)
        .catch(() => undefined)
    }, 0)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [])

  return { signals, setSignals, dataSource, refreshSignals }
}
