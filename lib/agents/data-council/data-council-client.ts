/**
 * Typed client + SSE encoder for the Data Strategy orchestration HTTP surface.
 * Mirrors `quality-client.ts` so wire-format knowledge (SSE framing, `data:`
 * prefix, JSON-per-event) lives in one place (SRP/DIP).
 *
 * Used by:
 *  - `app/api/data-council/agent/route.ts` — server-side SSE encoder.
 *  - `lib/hooks/use-data-council-stream.ts` — browser-side streaming consumer.
 */

import type {
  DataCouncilProcessOutput,
  DataCouncilStreamEvent,
} from "@/lib/agents/data-council/stream-contract"

/** A `meta` frame is emitted by the route only — carries the conversation id. */
export type DataCouncilMetaEvent = { type: "meta"; conversationId: string }

export type DataCouncilWireEvent = DataCouncilStreamEvent | DataCouncilMetaEvent

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isDataCouncilWireEvent(value: unknown): value is DataCouncilWireEvent {
  if (!isObjectRecord(value) || typeof value.type !== "string") return false

  if (value.type === "meta") {
    return typeof value.conversationId === "string"
  }

  if (value.type === "phase") {
    return (
      typeof value.phase === "string" &&
      typeof value.step === "number" &&
      typeof value.label === "string"
    )
  }

  if (value.type === "complete") {
    return isObjectRecord(value.output)
  }

  if (value.type === "error") {
    return typeof value.message === "string"
  }

  return false
}

/** Serialize one frame as `data: <json>\n\n` per the SSE spec. */
export function encodeDataCouncilSSEFrame(event: DataCouncilWireEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`
}

/**
 * Iterate parsed SSE events from a `Response.body` ReadableStream of bytes.
 * Skips comment lines, multi-line `data:` continuations, and malformed JSON.
 */
export async function* readDataCouncilSSEEvents(
  stream: ReadableStream<Uint8Array>,
  signal?: AbortSignal
): AsyncGenerator<DataCouncilWireEvent, void, unknown> {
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
          const parsed: unknown = JSON.parse(json)
          if (isDataCouncilWireEvent(parsed)) {
            yield parsed
          }
        } catch {
          // Drop malformed frames silently — best-effort transport.
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}

/** Request payload accepted by `POST /api/data-council/agent`. */
export type DataCouncilClientRequest = {
  query: string
  conversationId?: string
  signal?: AbortSignal
}

/**
 * Minimal transport contract — keeps `useDataCouncilStream` and any other
 * consumer testable without standing up a real HTTP fetch.
 */
export interface DataCouncilClient {
  stream(req: DataCouncilClientRequest): AsyncIterable<DataCouncilWireEvent>
}

async function parseErrorMessage(response: Response): Promise<string | null> {
  try {
    const payload = (await response.json()) as { error?: unknown; message?: unknown }
    const message = payload.error ?? payload.message
    return typeof message === "string" && message.trim().length > 0 ? message : null
  } catch {
    try {
      const text = await response.text()
      return text.trim().length > 0 ? text.trim() : null
    } catch {
      return null
    }
  }
}

/** Default fetch-backed client hitting the SSE route. */
export function createDataCouncilClient(): DataCouncilClient {
  return {
    async *stream(
      req: DataCouncilClientRequest
    ): AsyncGenerator<DataCouncilWireEvent, void, unknown> {
      const response = await fetch("/api/data-council/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: req.query,
          conversationId: req.conversationId,
          stream: true,
        }),
        credentials: "include",
        signal: req.signal,
      })

      if (!response.ok || !response.body) {
        const serverMessage = await parseErrorMessage(response)
        if (response.status === 401 || response.status === 403) {
          throw new Error(serverMessage ?? "Authentication required for Data Strategy stream.")
        }
        throw new Error(serverMessage ?? `Data Strategy stream request failed: ${response.status}`)
      }

      const contentType = response.headers.get("content-type") || ""
      if (!contentType.toLowerCase().includes("text/event-stream")) {
        const serverMessage = await parseErrorMessage(response)
        throw new Error(
          serverMessage ??
            "Data Strategy stream endpoint returned a non-stream response. Check auth/proxy configuration."
        )
      }

      yield* readDataCouncilSSEEvents(response.body, req.signal)
    },
  }
}

export type { DataCouncilProcessOutput, DataCouncilStreamEvent }
