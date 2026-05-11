import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/api/route-security', () => ({
  requireRole: vi.fn(),
  validateJson: vi.fn((schema: { safeParse: (payload: unknown) => { success: boolean; data?: unknown } }, payload: unknown) => {
    const parsed = schema.safeParse(payload)
    return parsed.success
      ? { data: parsed.data }
      : { response: new Response(JSON.stringify({ error: 'Invalid request payload' }), { status: 400 }) }
  }),
}))

import { requireRole } from '@/lib/api/route-security'
import { GET as getDiscoveryIntentRoute } from '@/app/api/safety/discovery-intent/route'
import { POST as postDiscoveryCommandRoute } from '@/app/api/safety/discovery-command/route'
import { POST as postDiscoveryRunsRoute } from '@/app/api/safety/discovery-runs/route'
import { safetyConfigService } from '@/lib/services/safety/config-service'

describe('Safety discovery intent and orchestration routes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('infers a comparative Discovery intent from the composer query', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', role: 'pv_reviewer' } } as any)
    vi.spyOn(safetyConfigService, 'getConfigOverview').mockResolvedValueOnce({
      products: [
        { id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', indication: 'AD', status: 'active', createdAt: new Date(), updatedAt: new Date() },
        { id: 'prod-2', name: 'Adbry', activeIngredient: 'tralokinumab', indication: 'AD', status: 'active', createdAt: new Date(), updatedAt: new Date() },
      ],
      events: [],
      rules: [],
    } as any)

    const response = await getDiscoveryIntentRoute(new Request('http://localhost/api/safety/discovery-intent?q=Compare%20Dupixent%20vs%20Adbry%20for%20emerging%20signals'))
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload.intent.analyticalMethod).toBe('comparative-review')
    expect(payload.intent.sources).toContain('faers')
    expect(payload.intent.sources).toContain('literature')
    expect(payload.intent.summary).toMatch(/Comparative review/i)
  })

  it('builds a multi-step Signals Agent run plan across internal and external sources', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'admin-1', role: 'pv_admin' } } as any)
    vi.spyOn(safetyConfigService, 'getConfigOverview').mockResolvedValueOnce({
      products: [
        { id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', indication: 'AD', status: 'active', createdAt: new Date(), updatedAt: new Date() },
      ],
      events: [],
      rules: [],
    } as any)

    const response = await postDiscoveryRunsRoute(new Request('http://localhost/api/safety/discovery-runs', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: 'Validate new Dupixent signal using internal cases, FAERS, and literature' }),
    }))
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload.run.steps.map((step: { id: string }) => step.id)).toEqual(
      expect.arrayContaining(['intent', 'internal-cases', 'faers', 'literature', 'synthesis']),
    )
    expect(payload.run.runLabel).toMatch(/Signals Agent/i)
  })

  it('adds a requested drug to the watchlist from the Discovery search bar command', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'admin-1', role: 'pv_admin' } } as any)
    vi.spyOn(safetyConfigService, 'getConfigOverview').mockResolvedValueOnce({
      products: [],
      events: [],
      rules: [],
    } as any)
    vi.spyOn(safetyConfigService, 'createMonitoredProduct').mockResolvedValueOnce({
      id: 'prod-spironolactone',
      name: 'Spironolactone',
      activeIngredient: 'spironolactone',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any)

    const response = await postDiscoveryCommandRoute(new Request('http://localhost/api/safety/discovery-command', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: 'Add Spironolactone to watch list' }),
    }))
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload.result.kind).toBe('watchlist-add')
    expect(payload.result.product.name).toBe('Spironolactone')
    expect(payload.result.summary).toMatch(/added to the watchlist/i)
  })

  it('returns a review-zone handoff when the queried drug is already on the watchlist', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', role: 'pv_reviewer' } } as any)
    vi.spyOn(safetyConfigService, 'getConfigOverview').mockResolvedValueOnce({
      products: [
        { id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', indication: 'AD', status: 'active', createdAt: new Date(), updatedAt: new Date() },
      ],
      events: [],
      rules: [],
    } as any)

    const response = await postDiscoveryCommandRoute(new Request('http://localhost/api/safety/discovery-command', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: 'Dupixent' }),
    }))
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload.result.kind).toBe('watchlist-review')
    expect(payload.result.runLabel).toMatch(/review zone/i)
    expect(payload.result.summary).toMatch(/already on the watchlist/i)
  })

  it('runs direct FAERS and literature research when the Discovery query is a drug not yet on the watchlist', async () => {
    vi.mocked(requireRole).mockResolvedValueOnce({ user: { id: 'reviewer-1', role: 'pv_reviewer' } } as any)
    vi.spyOn(safetyConfigService, 'getConfigOverview').mockResolvedValueOnce({
      products: [
        { id: 'prod-1', name: 'Dupixent', activeIngredient: 'dupilumab', indication: 'AD', status: 'active', createdAt: new Date(), updatedAt: new Date() },
      ],
      events: [],
      rules: [],
    } as any)

    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('api.fda.gov/drug/event.json')) {
        if (url.includes('count=patient.reaction.reactionmeddrapt.exact')) {
          return new Response(JSON.stringify({
            results: [
              { term: 'HYPERKALAEMIA', count: 24 },
              { term: 'RENAL IMPAIRMENT', count: 17 },
            ],
          }), { status: 200 })
        }

        if (url.includes('HYPERKALAEMIA')) {
          return new Response(JSON.stringify({ meta: { results: { total: 40 } } }), { status: 200 })
        }

        if (url.includes('RENAL%20IMPAIRMENT')) {
          return new Response(JSON.stringify({ meta: { results: { total: 55 } } }), { status: 200 })
        }

        return new Response(JSON.stringify({ meta: { results: { total: 180 } } }), { status: 200 })
      }

      if (url.includes('eutils.ncbi.nlm.nih.gov')) {
        return new Response(JSON.stringify({
          esearchresult: { count: '12', idlist: ['101', '102', '103'] },
        }), { status: 200 })
      }

      throw new Error(`Unhandled fetch: ${url}`)
    }))

    const response = await postDiscoveryCommandRoute(new Request('http://localhost/api/safety/discovery-command', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: 'Spironolactone' }),
    }))
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload.result.kind).toBe('drug-research')
    expect(payload.result.canAddToWatchlist).toBe(true)
    expect(payload.result.summary).toMatch(/Emerging FAERS signals/i)
    expect(payload.result.summary).toMatch(/HYPERKALAEMIA/i)
    expect(payload.result.summary).toMatch(/literature/i)
    expect(payload.result.actions.map((action: { title: string }) => action.title)).toEqual(
      expect.arrayContaining(['Queried FAERS', 'Queried literature']),
    )
  })
})