"use client"

import * as React from "react"
import {
  createGovernanceClient,
  type GovernanceClient,
  type GovernanceProcessOutput,
  type GovernanceToolCall,
} from "@/lib/agents/governance/governance-client"

/**
 * Per-event callbacks the hook fans out to. All optional so callers can
 * subscribe to just what they care about. Identity-stable refs are kept
 * internally so callers don't have to memoize.
 */
export type GovernanceStreamHandlers = {
  onMeta?: (conversationId: string) => void
  onPhase?: (step: number, label: string) => void
  onDelta?: (text: string) => void
  onToolCall?: (call: GovernanceToolCall) => void
  onComplete?: (output: GovernanceProcessOutput) => void
  onError?: (message: string) => void
}

export type GovernanceStreamRequest = {
  /** A stable identifier for the pending run — the effect keys off this. */
  id: string
  query: string
  conversationId?: string
}

/**
 * Drives a single governance streaming run keyed by `pending.id`. Sets up
 * the request when `pending` changes, aborts the request on cleanup, and
 * dispatches incoming events to the callbacks via a ref so the caller can
 * pass anonymous functions without re-triggering the effect.
 *
 * Encapsulates: fetch, SSE parsing, abort, event dispatch (SRP). The page
 * does not need to know about ReadableStream, TextDecoder, or SSE framing.
 */
export function useGovernanceStream(
  pending: GovernanceStreamRequest | null,
  handlers: GovernanceStreamHandlers,
  client: GovernanceClient = defaultClient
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
              handlersRef.current.onPhase?.(event.step, event.label)
              break
            case "delta":
              handlersRef.current.onDelta?.(event.text)
              break
            case "tool-call":
              handlersRef.current.onToolCall?.(event.toolCall)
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
          error instanceof Error ? error.message : "Governance orchestration failed."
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

// Lazy-init default client — only constructed when the hook is actually
// used (so tests that pass an explicit `client` arg never construct it).
let _defaultClient: GovernanceClient | null = null
const defaultClient: GovernanceClient = {
  stream(req) {
    if (!_defaultClient) _defaultClient = createGovernanceClient()
    return _defaultClient.stream(req)
  },
}
