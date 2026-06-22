/**
 * Typed client + SSE encoder for the quality orchestration HTTP surface
 * (M8 Phase 1). Mirrors `governance-client.ts` so wire-format knowledge (SSE
 * framing, `data:` prefix, JSON-per-event) lives in one place (SRP/DIP).
 *
 * Used by:
 *  - `app/api/quality/agent/route.ts` — server-side SSE encoder.
 *  - `lib/hooks/use-quality-stream.ts` — browser-side streaming consumer.
 */

import type {
  QualityProcessOutput,
  QualityStreamEvent,
} from "@/lib/agents/quality/quality-orchestrator"

/** A `meta` frame is emitted by the route only — carries the conversation id. */
export type QualityMetaEvent = { type: "meta"; conversationId: string }

export type QualityWireEvent = QualityStreamEvent | QualityMetaEvent

/** Serialize one frame as `data: <json>\n\n` per the SSE spec. */
export function encodeQualitySSEFrame(event: QualityWireEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`
}

/**
 * Iterate parsed SSE events from a `Response.body` ReadableStream of bytes.
 * Skips comment lines, multi-line `data:` continuations, and malformed JSON.
 */
export async function* readQualitySSEEvents(
  stream: ReadableStream<Uint8Array>,
  signal?: AbortSignal
): AsyncGenerator<QualityWireEvent, void, unknown> {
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
          yield JSON.parse(json) as QualityWireEvent
        } catch {
          // Drop malformed frames silently — best-effort transport.
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}

/** Request payload accepted by `POST /api/quality/agent`. */
export type QualityClientRequest = {
  query: string
  conversationId?: string
  signal?: AbortSignal
}

/**
 * Minimal transport contract — keeps `useQualityStream` and any other consumer
 * testable without standing up a real HTTP fetch.
 */
export interface QualityClient {
  stream(req: QualityClientRequest): AsyncIterable<QualityWireEvent>
}

/** Default fetch-backed client hitting the SSE route. */
export function createQualityClient(): QualityClient {
  return {
    async *stream(req: QualityClientRequest): AsyncGenerator<QualityWireEvent, void, unknown> {
      const response = await fetch("/api/quality/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: req.query,
          conversationId: req.conversationId,
          stream: true,
        }),
        signal: req.signal,
      })

      if (!response.ok || !response.body) {
        throw new Error(`Quality stream request failed: ${response.status}`)
      }

      yield* readQualitySSEEvents(response.body, req.signal)
    },
  }
}

export type { QualityProcessOutput, QualityStreamEvent }
