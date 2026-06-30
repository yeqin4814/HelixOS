import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireRole, validateJson } from '@/lib/api/route-security'
import { withApiHandler } from '@/lib/api/response-helpers'
import { safetyLiteratureService } from '@/lib/services/safety/literature-service'

const literatureReviewSchema = z.object({
  status: z.enum(['accepted', 'rejected']),
  rationale: z.string().trim().min(1).optional(),
})

export async function PATCH(
  request: Request,
  context: { params: Promise<{ signalId: string; literatureId: string }> },
) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin', 'pv_reviewer'])
    if ('response' in authResult) return authResult.response

    const payload = validateJson(literatureReviewSchema, await req.json())
    if ('response' in payload) return payload.response

    try {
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
      if (message.includes('not found')) {
        return NextResponse.json({ error: message }, { status: 404 })
      }
      throw error
    }
  })(request)
}