import { NextResponse } from 'next/server'
import { requireRole } from '@/lib/api/route-security'
import { withApiHandler } from '@/lib/api/response-helpers'
import { safetyAiSummaryService } from '@/lib/services/safety/ai-summary-service'

export async function POST(request: Request, context: { params: Promise<{ signalId: string }> }) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin', 'pv_reviewer'])
    if ('response' in authResult) return authResult.response

    try {
      const { signalId } = await context.params
      const result = await safetyAiSummaryService.generateSummaryDraft(signalId)
      return NextResponse.json(result)
    } catch (error) {
      console.error('Failed to generate Safety summary draft:', error)
      const message = error instanceof Error ? error.message : 'Failed to generate summary draft'
      if (message.includes('not found')) {
        return NextResponse.json({ error: message }, { status: 404 })
      }
      throw error
    }
  })(request)
}