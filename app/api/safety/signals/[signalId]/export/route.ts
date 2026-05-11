import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireRole, validateJson } from '@/lib/api/route-security'
import { safetyExportService } from '@/lib/services/safety/export-service'

const exportSchema = z.object({
  format: z.enum(['PDF', 'DOCX']),
})

export async function POST(request: Request, context: { params: Promise<{ signalId: string }> }) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer'])
  if ('response' in authResult) return authResult.response

  try {
    const payload = validateJson(exportSchema, await request.json())
    if ('response' in payload) return payload.response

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
    const status = message.includes('not found') ? 404 : 500
    return NextResponse.json({ error: message }, { status })
  }
}