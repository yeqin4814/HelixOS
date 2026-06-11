"use client"

import * as React from "react"
import {
  createProtocolClient,
  type ProtocolClient,
  type ProtocolProcessOutput,
} from "@/lib/agents/protocol/protocol-client"
import type { ProtocolPhase } from "@/lib/agents/protocol/protocol-types"

export type ProtocolStreamHandlers = {
  onMeta?: (conversationId: string) => void
  onPhase?: (step: number, label: string, phase: ProtocolPhase) => void
  onDelta?: (token: string) => void
  onToolCall?: (name: string, detail: string) => void
  onComplete?: (output: ProtocolProcessOutput) => void
  onError?: (message: string) => void
}

export type ProtocolStreamRequest = {
  id: string
  query: string
  conversationId?: string
}

export function useProtocolStream(
  pending: ProtocolStreamRequest | null,
  handlers: ProtocolStreamHandlers,
  client: ProtocolClient = defaultClient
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
            case "delta":
              handlersRef.current.onDelta?.(event.token)
              break
            case "tool-call":
              handlersRef.current.onToolCall?.(event.name, event.detail)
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
          error instanceof Error ? error.message : "Protocol orchestration failed."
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

let _defaultClient: ProtocolClient | null = null
const defaultClient: ProtocolClient = {
  stream(req) {
    if (!_defaultClient) _defaultClient = createProtocolClient()
    return _defaultClient.stream(req)
  },
}
