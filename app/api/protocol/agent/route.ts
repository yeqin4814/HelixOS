import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAuthenticated, validateJson } from "@/lib/api/route-security"
import {
  ProtocolStreamOrchestrator,
} from "@/lib/agents/protocol/protocol-orchestrator"
import type {
  ProtocolProcessInput,
  ProtocolStreamEvent,
} from "@/lib/agents/protocol/protocol-types"
import { encodeProtocolSSEFrame } from "@/lib/agents/protocol/protocol-client"

const protocolRequestSchema = z.object({
  query: z.string().min(1),
  conversationId: z.string().optional(),
  stream: z.boolean().optional(),
})

function streamProtocol(
  orchestrator: ProtocolStreamOrchestrator,
  input: ProtocolProcessInput,
  conversationId: string
): Response {
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (
        event: ProtocolStreamEvent | { type: "meta"; conversationId: string }
      ) => controller.enqueue(encoder.encode(encodeProtocolSSEFrame(event)))
      send({ type: "meta", conversationId })
      try {
        await orchestrator.processStream(input, send)
      } catch (error) {
        send({
          type: "error",
          message: error instanceof Error ? error.message : "Protocol orchestration failed",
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
  if ("response" in auth) return auth.response

  const rawBody = await request.json().catch(() => null)
  const parsed = validateJson(protocolRequestSchema, rawBody)
  if ("response" in parsed) return parsed.response

  const conversationId = parsed.data.conversationId ?? `proto-${crypto.randomUUID()}`
  const orchestrator = new ProtocolStreamOrchestrator()
  const input: ProtocolProcessInput = {
    query: parsed.data.query,
    threadId: conversationId,
    userId: auth.user.id,
  }

  if (parsed.data.stream) {
    return streamProtocol(orchestrator, input, conversationId)
  }

  try {
    const events: ProtocolStreamEvent[] = []
    await orchestrator.processStream(input, (e) => events.push(e))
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
    console.error("[protocol-route] non-stream orchestration failed", {
      conversationId,
      userId: auth.user.id,
      error: error instanceof Error ? { message: error.message, stack: error.stack } : error,
    })
    return NextResponse.json({ error: "Protocol orchestration failed" }, { status: 500 })
  }
}
