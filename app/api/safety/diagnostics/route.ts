import { NextResponse } from 'next/server'
import { requireRole } from '@/lib/api/route-security'
import { safetyConfigService } from '@/lib/services/safety/config-service'

export async function GET(request: Request) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer'])
  if ('response' in authResult) return authResult.response

  try {
    const diagnostics = await safetyConfigService.getOperationalDiagnostics()
    return NextResponse.json(diagnostics)
  } catch (error) {
    console.error('Failed to load Safety diagnostics:', error)
    return NextResponse.json({ error: 'Failed to load diagnostics' }, { status: 500 })
  }
}