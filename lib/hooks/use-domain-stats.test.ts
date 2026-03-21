import { describe, it, expect } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useDomainStats } from './use-domain-stats'

describe('useDomainStats Hook', () => {
  it('should calculate domain counts correctly', () => {
    const assets = [
      { domain: 'R&D' },
      { domain: 'rnd' },
      { domain: 'Commercial' },
      { domain: 'rd' },
      { domain: '' }
    ] as any[]

    const { result } = renderHook(() => useDomainStats(assets))

    expect(result.current.rd).toBe(3)
    expect(result.current.commercial).toBe(1)
    expect(result.current['unassigned']).toBe(1)
  })

  it('should handle empty list', () => {
    const { result } = renderHook(() => useDomainStats([]))
    expect(Object.keys(result.current).length).toBe(0)
  })
})
