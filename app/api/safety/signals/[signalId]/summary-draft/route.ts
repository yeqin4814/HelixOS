import { NextResponse } from 'next/server'
import { requireRole } from '@/lib/api/route-security'
import { safetyAiSummaryService } from '@/lib/services/safety/ai-summary-service'

export async function POST(request: Request, context: { params: Promise<{ signalId: string }> }) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer'])
  if ('response' in authResult) return authResult.response

  try {
    const { signalId } = await context.params
    const result = await safetyAiSummaryService.generateSummaryDraft(signalId)
    return NextResponse.json(result)
  } catch (error) {
    console.error('Failed to generate Safety summary draft:', error)
    const message = error instanceof Error ? error.message : 'Failed to generate summary draft'
    const status = message.includes('not found') ? 404 : 500
    return NextResponse.json({ error: message }, { status })
  }
}