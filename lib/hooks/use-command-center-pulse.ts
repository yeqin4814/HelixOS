"use client"

import * as React from 'react'
import type { CommandCenterPulse } from '@/lib/agents/command-center/pulse-types'
import { defaultPulse } from '@/lib/agents/command-center/pulse-types'

/**
 * Client hook that polls `/api/command-center/pulse` on a fixed cadence.
 * Returns a stable `defaultPulse()` until the first response lands so the
 * UI never has to handle `undefined`.
 */
export function useCommandCenterPulse(refreshMs: number = 60_000): CommandCenterPulse {
  const [pulse, setPulse] = React.useState<CommandCenterPulse>(() => defaultPulse())

  React.useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const res = await fetch('/api/command-center/pulse', { cache: 'no-store' })
        if (!res.ok) return
        const data = (await res.json()) as CommandCenterPulse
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
