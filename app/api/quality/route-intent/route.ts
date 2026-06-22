import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAuthenticated, validateJson } from "@/lib/api/route-security"
import { routeQualityIntent } from "@/lib/agents/quality/intent-router"

const requestSchema = z.object({
  query: z.string().min(1).max(2000),
})

/**
 * POST /api/quality/route-intent
 *
 * Classifies a free-form query into one of the Quality launcher's tool ids.
 * Auth required: the router consumes a fast-tier LLM call.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const auth = await requireAuthenticated(request)
  if ("response" in auth) return auth.response

  const rawBody = await request.json().catch(() => null)
  const parsed = validateJson(requestSchema, rawBody)
  if ("response" in parsed) return parsed.response

  try {
    const route = await routeQualityIntent({ query: parsed.data.query })
    return NextResponse.json(route)
  } catch (err) {
    return NextResponse.json(
      {
        error: "Quality intent routing failed",
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    )
  }
}
