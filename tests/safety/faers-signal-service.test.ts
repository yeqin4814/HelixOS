import { describe, expect, it, vi } from 'vitest'

import { analyzeFaersSignals, computeDisproportionality } from '@/lib/services/safety/faers-signal-service'

describe('FAERS signal service', () => {
  it('computes disproportionality metrics for a 2x2 table', () => {
    const score = computeDisproportionality('HYPERKALAEMIA', {
      a: 20,
      b: 80,
      c: 10,
      d: 890,
      n: 1000,
    })

    expect(score.prr).toBeCloseTo(18, 3)
    expect(score.ror).toBeCloseTo(22.25, 2)
    expect(score.rorLower95).toBeGreaterThan(1)
    expect(score.ic025).toBeGreaterThan(0)
    expect(score.isSignal).toBe(true)
    expect(score.isStrongSignal).toBe(true)
  })

  it('returns ranked FAERS signals with BH-FDR correction', async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)

      if (url.includes('patient.reaction.reactionmeddrapt.exact') && url.includes('patient.drug.openfda.generic_name')) {
        return new Response(
          JSON.stringify({
            results: [
              { term: 'HYPERKALAEMIA', count: 20 },
              { term: 'RENAL IMPAIRMENT', count: 10 },
            ],
          }),
          { status: 200 },
        )
      }

      if (url.includes('search=(') && url.includes('SPIRONOLACTONE') && url.includes('limit=1')) {
        return new Response(JSON.stringify({ meta: { results: { total: 100 } } }), { status: 200 })
      }

      if (url.includes('HYPERKALAEMIA') && url.includes('limit=1')) {
        return new Response(JSON.stringify({ meta: { results: { total: 30 } } }), { status: 200 })
      }

      if (url.includes('RENAL%20IMPAIRMENT') && url.includes('limit=1')) {
        return new Response(JSON.stringify({ meta: { results: { total: 60 } } }), { status: 200 })
      }

      if (url.includes('receivedate') && url.includes('limit=1') && !url.includes('SPIRONOLACTONE')) {
        return new Response(JSON.stringify({ meta: { results: { total: 1000 } } }), { status: 200 })
      }

      throw new Error(`Unhandled fetch: ${url}`)
    })

    const result = await analyzeFaersSignals(
      {
        drug: 'Spironolactone',
        dateFrom: '20230510',
        dateTo: '20260510',
        limit: 5,
      },
      fetchImpl,
    )

    expect(result.drug).toBe('Spironolactone')
    expect(result.totalReports).toBe(100)
    expect(result.signals).toHaveLength(2)
    expect(result.signals[0]).toMatchObject({
      reaction: 'HYPERKALAEMIA',
      count: 20,
      isSignal: true,
      isStrongSignal: true,
    })
    expect(result.signals[0].fdrPValue).toBeLessThanOrEqual(0.05)
    expect(result.signals[0].prr).toBeGreaterThan(result.signals[1].prr)
  })

  it('reuses a cached FAERS analysis for identical inputs', async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)

      if (url.includes('count=patient.reaction.reactionmeddrapt.exact')) {
        return new Response(JSON.stringify({ results: [{ term: 'HYPERKALAEMIA', count: 20 }] }), { status: 200 })
      }

      if (url.includes('HYPERKALAEMIA') && url.includes('limit=1')) {
        return new Response(JSON.stringify({ meta: { results: { total: 30 } } }), { status: 200 })
      }

      return new Response(JSON.stringify({ meta: { results: { total: 100 } } }), { status: 200 })
    })

    const input = { drug: 'Spironolactone', dateFrom: '20230510', dateTo: '20260510', seriousOnly: true, limit: 5 }

    const first = await analyzeFaersSignals(input, fetchImpl)
    const second = await analyzeFaersSignals(input, fetchImpl)

    expect(second).toEqual(first)
    expect(fetchImpl).toHaveBeenCalledTimes(4)
  })
})