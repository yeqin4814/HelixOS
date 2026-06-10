import { NextRequest, NextResponse } from "next/server"
import { requireAuthenticated } from "@/lib/api/route-security"
import { dispatchSemanticAction } from "@/lib/actions/semantic-actions"

export async function GET(request: NextRequest): Promise<NextResponse> {
  const auth = await requireAuthenticated(request)
  if ("response" in auth) {
    return auth.response
  }

  try {
    const results = await dispatchSemanticAction("AuditAgentActivity", {})
    return NextResponse.json({ success: true, ...results })
  } catch (error) {
    console.error("[governance-audit-route] failed", {
      userId: auth.user.id,
      error: error instanceof Error ? { message: error.message, stack: error.stack } : error,
    })
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
