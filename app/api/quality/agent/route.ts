import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAuthenticated, validateJson } from "@/lib/api/route-security"
import {
  QualityOrchestrator,
  type QualityProcessInput,
  type QualityStreamEvent,
} from "@/lib/agents/quality/quality-orchestrator"
import { encodeQualitySSEFrame } from "@/lib/agents/quality/quality-client"

const qualityRequestSchema = z.object({
  query: z.string().min(1),
  conversationId: z.string().optional(),
  stream: z.boolean().optional(),
})

/**
 * SSE response wrapper around `orchestrator.processStream`. Extracted so the
 * route handler stays focused on auth + validation + dispatch (SRP).
 */
function streamQuality(
  orchestrator: QualityOrchestrator,
  input: QualityProcessInput,
  conversationId: string
): Response {
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (
        event: QualityStreamEvent | { type: "meta"; conversationId: string }
      ) => {
        controller.enqueue(encoder.encode(encodeQualitySSEFrame(event)))
      }
      send({ type: "meta", conversationId })

      try {
        await orchestrator.processStream(input, send)
      } catch (error) {
        send({
          type: "error",
          message: error instanceof Error ? error.message : "Quality orchestration failed",
        })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  })
}

export async function POST(request: NextRequest): Promise<NextResponse | Response> {
  const auth = await requireAuthenticated(request)
  if ("response" in auth) {
    return auth.response
  }

  const rawBody = await request.json().catch(() => null)
  const parsed = validateJson(qualityRequestSchema, rawBody)
  if ("response" in parsed) {
    return parsed.response
  }

  const conversationId = parsed.data.conversationId ?? `qual-${crypto.randomUUID()}`
  const orchestrator = new QualityOrchestrator()
  const input: QualityProcessInput = {
    query: parsed.data.query,
    threadId: conversationId,
    userId: auth.user.id,
  }

  if (parsed.data.stream) {
    return streamQuality(orchestrator, input, conversationId)
  }

  // Non-stream fallback — collect events into a single JSON payload for
  // tests / non-browser callers.
  try {
    const events: QualityStreamEvent[] = []
    await orchestrator.processStream(input, (event) => events.push(event))
    const complete = events.find((e) => e.type === "complete")
    const error = events.find((e) => e.type === "error")
    if (error && error.type === "error") {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    return NextResponse.json({
      conversationId,
      output: complete && complete.type === "complete" ? complete.output : null,
      events,
    })
  } catch (error) {
    console.error("[quality-route] non-stream orchestration failed", {
      conversationId,
      userId: auth.user.id,
      error:
        error instanceof Error ? { message: error.message, stack: error.stack } : error,
    })
    return NextResponse.json({ error: "Quality orchestration failed" }, { status: 500 })
  }
}
