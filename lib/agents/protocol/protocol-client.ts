/**
 * Typed client + SSE encoder for the protocol agent HTTP surface (Slice 1).
 * Wire-format knowledge (SSE framing, `data:` prefix, JSON-per-event) lives
 * here only (SRP/DIP). Mirrors `quality-client.ts`.
 */

import type {
  ProtocolProcessOutput,
  ProtocolStreamEvent,
} from "@/lib/agents/protocol/protocol-types"

export type ProtocolMetaEvent = { type: "meta"; conversationId: string }
export type ProtocolWireEvent = ProtocolStreamEvent | ProtocolMetaEvent

export function encodeProtocolSSEFrame(event: ProtocolWireEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`
}

export async function* readProtocolSSEEvents(
  stream: ReadableStream<Uint8Array>,
  signal?: AbortSignal
): AsyncGenerator<ProtocolWireEvent, void, unknown> {
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  try {
    while (true) {
      if (signal?.aborted) return
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      let sep: number
      while ((sep = buffer.indexOf("\n\n")) !== -1) {
        const frame = buffer.slice(0, sep)
        buffer = buffer.slice(sep + 2)
        const dataLine = frame.split("\n").find((l) => l.startsWith("data:"))
        if (!dataLine) continue
        const json = dataLine.slice(5).trim()
        if (!json) continue
        try {
          yield JSON.parse(json) as ProtocolWireEvent
        } catch {
          // Drop malformed frames silently.
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}

export type ProtocolClientRequest = {
  query: string
  conversationId?: string
  signal?: AbortSignal
}

export interface ProtocolClient {
  stream(req: ProtocolClientRequest): AsyncIterable<ProtocolWireEvent>
}

export function createProtocolClient(): ProtocolClient {
  return {
    async *stream(req) {
      const response = await fetch("/api/protocol/agent", {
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
        throw new Error(`Protocol stream request failed: ${response.status}`)
      }
      yield* readProtocolSSEEvents(response.body, req.signal)
    },
  }
}

export type { ProtocolProcessOutput, ProtocolStreamEvent }
