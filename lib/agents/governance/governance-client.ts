/**
 * Typed client + SSE encoder for the governance orchestration HTTP surface.
 *
 * Used by:
 *  - `app/api/command-center/governance/route.ts` — server-side SSE encoder.
 *  - `app/command-center/page.tsx` — browser-side streaming consumer.
 *
 * Keeps wire-format knowledge (SSE framing, JSON-per-event, `data:` prefix)
 * in one place so the route handler and the UI hook each have a single
 * narrow responsibility (SRP/DIP).
 */

import type {
  GovernanceProcessOutput,
  GovernanceStreamEvent,
  GovernanceToolCall,
} from "@/lib/agents/governance/governance-orchestrator"

/** A `meta` frame is emitted by the route only — carries the conversation id. */
export type GovernanceMetaEvent = { type: "meta"; conversationId: string }

export type GovernanceWireEvent = GovernanceStreamEvent | GovernanceMetaEvent

/** Serialize one frame as `data: <json>\n\n` per the SSE spec. */
export function encodeSSEFrame(event: GovernanceWireEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`
}

/**
 * Iterate parsed SSE events from a `Response.body` ReadableStream of bytes.
 * Skips comment lines, multi-line `data:` continuations, and malformed JSON.
 */
export async function* readSSEEvents(
  stream: ReadableStream<Uint8Array>,
  signal?: AbortSignal
): AsyncGenerator<GovernanceWireEvent, void, unknown> {
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let buffer = ""

  try {
    while (true) {
      if (signal?.aborted) return
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })

      let separatorIdx: number
      while ((separatorIdx = buffer.indexOf("\n\n")) !== -1) {
        const frame = buffer.slice(0, separatorIdx)
        buffer = buffer.slice(separatorIdx + 2)
        const dataLine = frame.split("\n").find((line) => line.startsWith("data:"))
        if (!dataLine) continue
        const json = dataLine.slice(5).trim()
        if (!json) continue
        try {
          yield JSON.parse(json) as GovernanceWireEvent
        } catch {
          // Drop malformed frames silently — they are best-effort transport.
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}

/** Request payload accepted by `POST /api/command-center/governance`. */
export type GovernanceClientRequest = {
  query: string
  conversationId?: string
  signal?: AbortSignal
}

/**
 * Minimal transport contract — keeps `useGovernanceStream` and any other
 * consumer testable without standing up a real HTTP fetch.
 */
export interface GovernanceClient {
  stream(req: GovernanceClientRequest): AsyncIterable<GovernanceWireEvent>
}

/** Production HTTP transport — POSTs SSE-mode to the orchestration endpoint. */
export function createGovernanceClient(
  fetchImpl: typeof fetch = fetch.bind(globalThis),
  endpoint: string = "/api/command-center/governance"
): GovernanceClient {
  return {
    async *stream({ query, conversationId, signal }) {
      const response = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          query,
          conversationId,
          stream: true,
        }),
        signal,
      })

      if (!response.ok || !response.body) {
        throw new Error(`Governance request failed (${response.status})`)
      }

      yield* readSSEEvents(response.body, signal)
    },
  }
}

// Re-export the wire event types so consumers can import everything from
// this module without reaching into the orchestrator.
export type {
  GovernanceProcessOutput,
  GovernanceStreamEvent,
  GovernanceToolCall,
}
