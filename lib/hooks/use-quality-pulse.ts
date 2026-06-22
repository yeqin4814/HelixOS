"use client"

import * as React from "react"
import type { QualityPulse } from "@/lib/agents/quality/pulse-types"
import { defaultQualityPulse } from "@/lib/agents/quality/pulse-types"

/**
 * Client hook that polls `/api/quality/pulse` on a fixed cadence (M8 Phase 4).
 * Returns a stable `defaultQualityPulse()` until the first response lands so
 * the UI never has to handle `undefined`. Mirrors `useCommandCenterPulse`.
 */
export function useQualityPulse(refreshMs: number = 60_000): QualityPulse {
  const [pulse, setPulse] = React.useState<QualityPulse>(() => defaultQualityPulse())

  React.useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const res = await fetch("/api/quality/pulse", { cache: "no-store" })
        if (!res.ok) return
        const data = (await res.json()) as QualityPulse
        if (!cancelled) setPulse(data)
      } catch {
        // best-effort — keep last pulse on transient error
      }
    }

    void load()
    const handle = setInterval(load, refreshMs)
    return () => {
      cancelled = true
      clearInterval(handle)
    }
  }, [refreshMs])

  return pulse
}
