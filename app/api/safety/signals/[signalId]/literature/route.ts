import { NextResponse } from 'next/server'
import { requireAuthenticated, requireRole } from '@/lib/api/route-security'
import { safetyLiteratureService } from '@/lib/services/safety/literature-service'

export async function GET(request: Request, context: { params: Promise<{ signalId: string }> }) {
  const authResult = await requireAuthenticated(request)
  if ('response' in authResult) return authResult.response

  try {
    const { signalId } = await context.params
    const links = await safetyLiteratureService.listSignalLiterature(signalId)
    return NextResponse.json({ links })
  } catch (error) {
    console.error('Failed to load Safety literature links:', error)
    return NextResponse.json({ error: 'Failed to load literature links' }, { status: 500 })
  }
}

export async function POST(request: Request, context: { params: Promise<{ signalId: string }> }) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer'])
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
    const status = message.includes('not found') ? 404 : 500
    return NextResponse.json({ error: message }, { status })
  }
}