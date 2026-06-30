import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireRole, validateJson } from '@/lib/api/route-security'
import { withApiHandler } from '@/lib/api/response-helpers'
import { safetyExportService } from '@/lib/services/safety/export-service'

const exportSchema = z.object({
  format: z.enum(['PDF', 'DOCX']),
})

export async function POST(request: Request, context: { params: Promise<{ signalId: string }> }) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin', 'pv_reviewer'])
    if ('response' in authResult) return authResult.response

    const payload = validateJson(exportSchema, await req.json())
    if ('response' in payload) return payload.response

    try {
      const { signalId } = await context.params
      const result = await safetyExportService.generateSignalExport({
        signalId,
        exportFormat: payload.data.format,
        actor: authResult.user.id,
        actorRole: authResult.user.role as 'pv_admin' | 'pv_reviewer',
      })

      return NextResponse.json(result)
    } catch (error) {
      console.error('Failed to generate Safety export:', error)
      const message = error instanceof Error ? error.message : 'Failed to generate export'
      if (message.includes('not found')) {
        return NextResponse.json({ error: message }, { status: 404 })
      }
      throw error
    }
  })(request)
}