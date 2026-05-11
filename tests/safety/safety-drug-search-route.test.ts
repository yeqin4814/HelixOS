import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/api/route-security', () => ({
  requireRole: vi.fn(),
}))

import { requireRole } from '@/lib/api/route-security'
import { GET as getDrugSearchRoute } from '@/app/api/safety/drug-search/route'
import { safetyConfigService } from '@/lib/services/safety/config-service'

describe('Safety drug search route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('fetch', vi.fn())
  })

  it('returns deduplicated local and OpenFDA watchlist suggestions', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'admin-1', role: 'pv_admin' } } as any)
    vi.spyOn(safetyConfigService, 'getConfigOverview').mockResolvedValueOnce({
      products: [
        {
          id: 'prod-1',
          name: 'Dupixent',
          activeIngredient: 'dupilumab',
          indication: 'Atopic dermatitis',
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      events: [],
      rules: [],
    } as any)

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [
          {
            openfda: {
              brand_name: ['Dupixent'],
              generic_name: ['dupilumab'],
              manufacturer_name: ['Regeneron'],
            },
          },
          {
            openfda: {
              brand_name: ['Dupimab Trial'],
              generic_name: ['dupimab'],
              manufacturer_name: ['Example Labs'],
            },
          },
        ],
      }),
    } as Response)

    const response = await getDrugSearchRoute(new Request('http://localhost/api/safety/drug-search?q=dupi'))
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload.matches).toHaveLength(2)
    expect(payload.matches[0]).toMatchObject({
      name: 'Dupixent',
      activeIngredient: 'dupilumab',
      alreadyMonitored: true,
    })
    expect(payload.matches[1]).toMatchObject({
      name: 'Dupimab Trial',
      source: 'openfda',
      alreadyMonitored: false,
    })
  })

  it('rejects too-short drug queries', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', role: 'pv_reviewer' } } as any)

    const response = await getDrugSearchRoute(new Request('http://localhost/api/safety/drug-search?q=d'))
    const payload = await response.json()

    expect(response.status).toBe(400)
    expect(payload.error).toMatch(/at least 2 characters/i)
  })
})