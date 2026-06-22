"use client"

import * as React from "react"
import {
  createDataCouncilClient,
  type DataCouncilClient,
  type DataCouncilProcessOutput,
} from "@/lib/agents/data-council/data-council-client"
import type { DataCouncilPhase } from "@/lib/agents/data-council/stream-contract"

/**
 * Per-event callbacks the hook fans out to. All optional so callers subscribe
 * to just what they care about. Mirrors `useQualityStream` — Data Strategy
 * streams node-transition phases + a structured complete (no token deltas), so
 * there is no `onDelta`.
 */
export type DataCouncilStreamHandlers = {
  onMeta?: (conversationId: string) => void
  onPhase?: (step: number, label: string, phase: DataCouncilPhase) => void
  onComplete?: (output: DataCouncilProcessOutput) => void
  onError?: (message: string) => void
}

export type DataCouncilStreamRequest = {
  /** A stable identifier for the pending run — the effect keys off this. */
  id: string
  query: string
  conversationId?: string
}

/**
 * Drives a single Data Strategy streaming run keyed by `pending.id`. Sets up the
 * request when `pending` changes, aborts on cleanup, and dispatches events to
 * callbacks via a ref so callers can pass anonymous functions without
 * re-triggering the effect. Encapsulates fetch + SSE parsing + abort (SRP).
 */
export function useDataCouncilStream(
  pending: DataCouncilStreamRequest | null,
  handlers: DataCouncilStreamHandlers,
  client: DataCouncilClient = defaultClient
): void {
  const handlersRef = React.useRef(handlers)
  handlersRef.current = handlers

  React.useEffect(() => {
    if (!pending) return

    const abort = new AbortController()
    let cancelled = false

    async function run() {
      try {
        const events = client.stream({
          query: pending!.query,
          conversationId: pending!.conversationId,
          signal: abort.signal,
        })

        for await (const event of events) {
          if (cancelled) return

          switch (event.type) {
            case "meta":
              handlersRef.current.onMeta?.(event.conversationId)
              break
            case "phase":
              handlersRef.current.onPhase?.(event.step, event.label, event.phase)
              break
            case "complete":
              handlersRef.current.onComplete?.(event.output)
              break
            case "error":
              handlersRef.current.onError?.(event.message)
              break
          }
        }
      } catch (error) {
        if (cancelled || (error as Error)?.name === "AbortError") return
        handlersRef.current.onError?.(
          error instanceof Error ? error.message : "Data Strategy orchestration failed."
        )
      }
    }

    void run()

    return () => {
      cancelled = true
      abort.abort()
    }
  }, [pending, client])
}

// Lazy-init default client — only constructed when the hook is actually used.
let _defaultClient: DataCouncilClient | null = null
const defaultClient: DataCouncilClient = {
  stream(req) {
    if (!_defaultClient) _defaultClient = createDataCouncilClient()
    return _defaultClient.stream(req)
  },
}
