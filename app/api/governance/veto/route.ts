import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { requireAuthenticated, validateJson } from "@/lib/api/route-security"
import { dispatchSemanticAction } from "@/lib/actions/semantic-actions"

const vetoSchema = z.object({
  actionId: z.string().min(1),
  reason: z.string().min(1),
})

export async function POST(request: NextRequest): Promise<NextResponse> {
  const auth = await requireAuthenticated(request)
  if ("response" in auth) {
    return auth.response
  }

  const body = await request.json().catch(() => null)
  const parsed = validateJson(vetoSchema, body)
  if ("response" in parsed) {
    return parsed.response
  }

  try {
    const results = await dispatchSemanticAction("VetoGovernanceAction", parsed.data)
    return NextResponse.json({ success: true, ...results })
  } catch (error) {
    console.error("[governance-veto-route] failed", {
      userId: auth.user.id,
      actionId: parsed.data.actionId,
      error: error instanceof Error ? { message: error.message, stack: error.stack } : error,
    })
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
