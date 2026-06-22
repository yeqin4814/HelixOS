import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAuthenticated, validateJson } from "@/lib/api/route-security"
import { AllianceOrchestrator } from "@/lib/agents/data-council/alliance-orchestrator"
import { PortfolioStrategyOrchestrator } from "@/lib/agents/data-council/portfolio-orchestrator"
import { routeDataCouncilFamily } from "@/lib/agents/data-council/portfolio-demo-scenarios"
import { encodeDataCouncilSSEFrame } from "@/lib/agents/data-council/data-council-client"
import type {
  DataCouncilProcessInput,
  DataCouncilStreamEvent,
} from "@/lib/agents/data-council/stream-contract"

/**
 * Shared streaming contract both family orchestrators satisfy. Lets the route
 * dispatch by family without caring which engine produced the events (both emit
 * `DataCouncilStreamEvent` so the SSE wire, client, hook, and panel are
 * unchanged). The `request` field on `DataCouncilProcessInput` is the portfolio
 * live-audit hook; the launcher resolves audits from the query via the demo
 * scenarios, so this endpoint does not populate `request` yet (live structured-
 * request audits are a deferred slice, design spec §11).
 */
type DataCouncilStreamer = {
  processStream(
    input: DataCouncilProcessInput,
    onEvent: (event: DataCouncilStreamEvent) => void
  ): Promise<void>
}

const dataCouncilRequestSchema = z.object({
  query: z.string().min(1),
  conversationId: z.string().optional(),
  vendorId: z.string().optional(),
  stream: z.boolean().optional(),
})

/**
 * SSE response wrapper around `orchestrator.processStream`. Extracted so the
 * route handler stays focused on auth + validation + dispatch (SRP).
 */
function streamDataCouncil(
  orchestrator: DataCouncilStreamer,
  input: DataCouncilProcessInput,
  conversationId: string
): Response {
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (
        event: DataCouncilStreamEvent | { type: "meta"; conversationId: string }
      ) => {
        controller.enqueue(encoder.encode(encodeDataCouncilSSEFrame(event)))
      }
      send({ type: "meta", conversationId })

      try {
        await orchestrator.processStream(input, send)
      } catch (error) {
        send({
          type: "error",
          message:
            error instanceof Error ? error.message : "Data Strategy orchestration failed",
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
  const parsed = validateJson(dataCouncilRequestSchema, rawBody)
  if ("response" in parsed) {
    return parsed.response
  }

  const conversationId = parsed.data.conversationId ?? `dc-${crypto.randomUUID()}`
  // Route-level family dispatch (deterministic keyword classifier, no LLM): a
  // portfolio query runs the `PortfolioStrategyOrchestrator` (which sub-routes to
  // the duplicate-spend Auditor or the FFP intake agent); everything else runs
  // the alliance orchestrator. Both satisfy `DataCouncilStreamer`. Ambiguous
  // queries default to alliance — the original, safe behavior.
  const usePortfolio = routeDataCouncilFamily(parsed.data.query) === "portfolio"
  const orchestrator: DataCouncilStreamer = usePortfolio
    ? new PortfolioStrategyOrchestrator()
    : new AllianceOrchestrator()
  const input: DataCouncilProcessInput = {
    query: parsed.data.query,
    threadId: conversationId,
    userId: auth.user.id,
    vendorId: parsed.data.vendorId,
  }

  if (parsed.data.stream) {
    return streamDataCouncil(orchestrator, input, conversationId)
  }

  // Non-stream fallback — collect events into a single JSON payload for
  // tests / non-browser callers.
  try {
    const events: DataCouncilStreamEvent[] = []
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
    console.error("[data-council-route] non-stream orchestration failed", {
      conversationId,
      userId: auth.user.id,
      error:
        error instanceof Error ? { message: error.message, stack: error.stack } : error,
    })
    return NextResponse.json({ error: "Data Strategy orchestration failed" }, { status: 500 })
  }
}
