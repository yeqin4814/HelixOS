import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAuthenticated, validateJson } from "@/lib/api/route-security"
import {
  GovernanceOrchestrator,
  type GovernanceProcessInput,
  type GovernanceStreamEvent,
} from "@/lib/agents/governance/governance-orchestrator"
import { encodeSSEFrame } from "@/lib/agents/governance/governance-client"

const governanceRequestSchema = z.object({
  query: z.string().min(1),
  conversationId: z.string().optional(),
  stream: z.boolean().optional(),
})

/**
 * SSE response wrapper around `orchestrator.processStream`. Extracted so the
 * route handler stays focused on auth + validation + dispatch (SRP).
 */
function streamGovernance(
  orchestrator: GovernanceOrchestrator,
  input: GovernanceProcessInput,
  conversationId: string
): Response {
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: GovernanceStreamEvent | { type: "meta"; conversationId: string }) => {
        controller.enqueue(encoder.encode(encodeSSEFrame(event)))
      }
      send({ type: "meta", conversationId })

      try {
        await orchestrator.processStream(input, send)
      } catch (error) {
        send({
          type: "error",
          message: error instanceof Error ? error.message : "Governance orchestration failed",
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
  const parsed = validateJson(governanceRequestSchema, rawBody)
  if ("response" in parsed) {
    return parsed.response
  }

  const conversationId = parsed.data.conversationId ?? `gov-${crypto.randomUUID()}`
  const orchestrator = new GovernanceOrchestrator()
  const input: GovernanceProcessInput = {
    query: parsed.data.query,
    threadId: conversationId,
    userId: auth.user.id,
  }

  if (parsed.data.stream) {
    return streamGovernance(orchestrator, input, conversationId)
  }

  // Non-stream fallback (kept for tests / non-browser callers).
  try {
    const execution = await orchestrator.process(input)
    return NextResponse.json({
      conversationId,
      ...execution,
    })
  } catch (error) {
    console.error("[governance-route] non-stream orchestration failed", {
      conversationId,
      userId: auth.user.id,
      error:
        error instanceof Error
          ? { message: error.message, stack: error.stack }
          : error,
    })
    return NextResponse.json(
      {
        error: "Governance orchestration failed",
      },
      { status: 500 }
    )
  }
}
