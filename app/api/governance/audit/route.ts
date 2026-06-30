import { NextResponse } from "next/server"
import { requireAuthenticated } from "@/lib/api/route-security"
import { dispatchSemanticAction } from "@/lib/actions/semantic-actions"
import { withApiHandler } from "@/lib/api/response-helpers"

export const GET = withApiHandler(async (request: Request): Promise<NextResponse> => {
  const auth = await requireAuthenticated(request)
  if ("response" in auth) {
    return auth.response
  }

  const results = await dispatchSemanticAction("AuditAgentActivity", {})
  return NextResponse.json({ success: true, ...results })
})
