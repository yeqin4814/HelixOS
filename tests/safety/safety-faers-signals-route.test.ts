import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/api/route-security', () => ({
  requireRole: vi.fn(),
}))

vi.mock('@/lib/services/safety/faers-signal-service', () => ({
  analyzeFaersSignals: vi.fn(),
}))

import { requireRole } from '@/lib/api/route-security'
import { GET as getFaersSignalsRoute } from '@/app/api/safety/faers-signals/route'
import { analyzeFaersSignals } from '@/lib/services/safety/faers-signal-service'

describe('Safety FAERS signals route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns ranked FAERS signal metrics for a drug query', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', role: 'pv_reviewer' } } as any)
    vi.mocked(analyzeFaersSignals).mockResolvedValueOnce({
      drug: 'Spironolactone',
      totalReports: 100,
      dateFrom: '20230510',
      dateTo: '20260510',
      signals: [
        {
          reaction: 'HYPERKALAEMIA',
          count: 20,
          prr: 18,
          prrChi2: 120,
          prrPValue: 0.0001,
          ror: 22.25,
          rorLower95: 10,
          rorUpper95: 44,
          ic: 3,
          ic025: 2,
          ic975: 4,
          fdrPValue: 0.0002,
          isSignal: true,
          isStrongSignal: true,
        },
      ],
    } as any)

    const response = await getFaersSignalsRoute(
      new Request('http://localhost/api/safety/faers-signals?drug=Spironolactone&from=20230510&to=20260510'),
    )
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload.drug).toBe('Spironolactone')
    expect(payload.signals[0]).toMatchObject({ reaction: 'HYPERKALAEMIA', isStrongSignal: true })
  })

  it('rejects requests without a drug query', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', role: 'pv_reviewer' } } as any)

    const response = await getFaersSignalsRoute(new Request('http://localhost/api/safety/faers-signals'))
    const payload = await response.json()

    expect(response.status).toBe(400)
    expect(payload.error).toMatch(/drug is required/i)
  })
})