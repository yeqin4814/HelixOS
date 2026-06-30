import { NextResponse } from 'next/server'
import { requireRole } from '@/lib/api/route-security'
import { withApiHandler } from '@/lib/api/response-helpers'
import { safetyConfigService } from '@/lib/services/safety/config-service'

export async function GET(request: Request) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin', 'pv_reviewer'])
    if ('response' in authResult) return authResult.response

    const diagnostics = await safetyConfigService.getOperationalDiagnostics()
    return NextResponse.json(diagnostics)
  })(request)
}