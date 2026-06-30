import { NextResponse } from "next/server"
import { z } from "zod"
import { requireAuthenticated, validateJson } from "@/lib/api/route-security"
import { dispatchSemanticAction } from "@/lib/actions/semantic-actions"
import { withApiHandler } from "@/lib/api/response-helpers"

const vetoSchema = z.object({
  actionId: z.string().min(1),
  reason: z.string().min(1),
})

export const POST = withApiHandler(async (request: Request): Promise<NextResponse> => {
  const auth = await requireAuthenticated(request)
  if ("response" in auth) {
    return auth.response
  }

  const body = await request.json().catch(() => null)
  const parsed = validateJson(vetoSchema, body)
  if ("response" in parsed) {
    return parsed.response
  }

  const results = await dispatchSemanticAction("VetoGovernanceAction", parsed.data)
  return NextResponse.json({ success: true, ...results })
})
