"use client"

import * as React from 'react'
import type { IntentRoute } from '@/lib/agents/command-center/intent-router'
import { classifyCommandCenterIntent } from '@/lib/launcher/local-classifier'

/**
 * Client hook that asks the intent router which tool the current textarea
 * text best maps to. Debounces input so we don't spam the LLM on every
 * keystroke. Returns null until the first successful classification.
 *
 * Loop engineering: the suggestion is a hint, not a command. The user
 * always remains in control of which tool fires.
 */
export function useIntentSuggestion(
  query: string,
  options: { debounceMs?: number; minLength?: number } = {},
): IntentRoute | null {
  const debounceMs = options.debounceMs ?? 300
  const minLength = options.minLength ?? 3
  const [route, setRoute] = React.useState<IntentRoute | null>(null)

  // Immediate local hint — no debounce, no network. Replaced by LLM result.
  React.useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < minLength) {
      setRoute(null)
      return
    }
    const local = classifyCommandCenterIntent(trimmed)
    if (local) setRoute(local as IntentRoute)
  }, [query, minLength])

  React.useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < minLength) {
      return
    }

    const abort = new AbortController()
    const handle = setTimeout(() => {
      void (async () => {
        try {
          const res = await fetch('/api/command-center/route-intent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: trimmed }),
            signal: abort.signal,
          })
          if (!res.ok) return
          const data = (await res.json()) as IntentRoute
          setRoute(data)
        } catch {
          // ignore — best-effort hint
        }
      })()
    }, debounceMs)

    return () => {
      clearTimeout(handle)
      abort.abort()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, debounceMs, minLength])

  return route
}
