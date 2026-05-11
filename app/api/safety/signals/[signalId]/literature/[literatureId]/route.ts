import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireRole, validateJson } from '@/lib/api/route-security'
import { safetyLiteratureService } from '@/lib/services/safety/literature-service'

const literatureReviewSchema = z.object({
  status: z.enum(['accepted', 'rejected']),
  rationale: z.string().trim().min(1).optional(),
})

export async function PATCH(
  request: Request,
  context: { params: Promise<{ signalId: string; literatureId: string }> },
) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer'])
  if ('response' in authResult) return authResult.response

  try {
    const payload = validateJson(literatureReviewSchema, await request.json())
    if ('response' in payload) return payload.response

    const { signalId, literatureId } = await context.params
    const result = await safetyLiteratureService.reviewSignalLiterature({
      signalId,
      literatureId,
      status: payload.data.status,
      rationale: payload.data.rationale,
      actor: authResult.user.id,
      actorRole: authResult.user.role as 'pv_admin' | 'pv_reviewer',
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Failed to review Safety literature link:', error)
    const message = error instanceof Error ? error.message : 'Failed to review literature link'
    const status = message.includes('not found') ? 404 : 500
    return NextResponse.json({ error: message }, { status })
  }
}