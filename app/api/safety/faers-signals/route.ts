import { NextResponse } from 'next/server'
import { requireRole } from '@/lib/api/route-security'
import { analyzeFaersSignals } from '@/lib/services/safety/faers-signal-service'

export async function GET(request: Request) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer', 'pv_read_only'])
  if ('response' in authResult) return authResult.response

  const { searchParams } = new URL(request.url)
  const drug = searchParams.get('drug')?.trim() ?? ''
  const from = searchParams.get('from')?.trim() ?? undefined
  const to = searchParams.get('to')?.trim() ?? undefined
  const seriousOnly = searchParams.get('seriousOnly') === 'true'
  const limit = Number.parseInt(searchParams.get('limit') ?? '10', 10)

  if (!drug) {
    return NextResponse.json({ error: 'drug is required' }, { status: 400 })
  }

  try {
    const result = await analyzeFaersSignals({
      drug,
      dateFrom: from,
      dateTo: to,
      seriousOnly,
      limit: Number.isFinite(limit) ? limit : 10,
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Failed to analyze FAERS signals:', error)
    return NextResponse.json({ error: 'Failed to analyze FAERS signals' }, { status: 500 })
  }
}