import { NextResponse } from 'next/server'
import { requireAuthenticated, requireRole } from '@/lib/api/route-security'
import { withApiHandler } from '@/lib/api/response-helpers'
import { safetyLiteratureService } from '@/lib/services/safety/literature-service'

export async function GET(request: Request, context: { params: Promise<{ signalId: string }> }) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireAuthenticated(req)
    if ('response' in authResult) return authResult.response

    const { signalId } = await context.params
    const links = await safetyLiteratureService.listSignalLiterature(signalId)
    return NextResponse.json({ links })
  })(request)
}

export async function POST(request: Request, context: { params: Promise<{ signalId: string }> }) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin', 'pv_reviewer'])
    if ('response' in authResult) return authResult.response

    try {
      const { signalId } = await context.params
      const result = await safetyLiteratureService.monitorSignalLiterature(signalId)
      return NextResponse.json({
        links: result.links,
        summary: {
          query: result.query,
          createdCount: result.createdCount,
          updatedCount: result.updatedCount,
        },
      })
    } catch (error) {
      console.error('Failed to monitor Safety literature:', error)
      const message = error instanceof Error ? error.message : 'Failed to monitor literature'
      if (message.includes('not found')) {
        return NextResponse.json({ error: message }, { status: 404 })
      }
      throw error
    }
  })(request)
}