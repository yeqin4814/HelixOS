import { NextResponse } from 'next/server'
import { requireRole } from '@/lib/api/route-security'
import { withApiHandler } from '@/lib/api/response-helpers'
import { analyzeFaersSignals } from '@/lib/services/safety/faers-signal-service'

export async function GET(request: Request) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin', 'pv_reviewer', 'pv_read_only'])
    if ('response' in authResult) return authResult.response

    const searchParams = new URL(req.url).searchParams
    const drug = searchParams.get('drug')?.trim() ?? ''
    const from = searchParams.get('from')?.trim() ?? undefined
    const to = searchParams.get('to')?.trim() ?? undefined
    const seriousOnly = searchParams.get('seriousOnly') === 'true'
    const limit = Number.parseInt(searchParams.get('limit') ?? '10', 10)

    if (!drug) {
      return NextResponse.json({ error: 'drug is required' }, { status: 400 })
    }

    const result = await analyzeFaersSignals({
      drug,
      dateFrom: from,
      dateTo: to,
      seriousOnly,
      limit: Number.isFinite(limit) ? limit : 10,
    })

    return NextResponse.json(result)
  })(request)
}