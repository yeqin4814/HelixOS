import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAuthenticated, validateJson } from "@/lib/api/route-security"
import { GovernanceOrchestrator } from "@/lib/agents/governance/governance-orchestrator"

const governanceRequestSchema = z.object({
  query: z.string().min(1),
  conversationId: z.string().optional(),
})

export async function POST(request: NextRequest): Promise<NextResponse> {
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

  try {
    const orchestrator = new GovernanceOrchestrator()
    const execution = await orchestrator.process({
      query: parsed.data.query,
      threadId: conversationId,
      userId: auth.user.id,
    })

    return NextResponse.json({
      conversationId,
      ...execution,
    })
  } catch {
    return NextResponse.json(
      {
        error: "Governance orchestration failed",
      },
      { status: 500 }
    )
  }
}
