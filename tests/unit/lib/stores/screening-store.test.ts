import { describe, expect, it } from 'vitest'

import { normalizeScreeningDecisionForStore } from '@/lib/stores/screening-store'

describe('normalizeScreeningDecisionForStore', () => {
  it('maps server screening decisions into the client store shape', () => {
    expect(
      normalizeScreeningDecisionForStore({
        sourceId: 'src-1',
        decision: 'needs_review',
        explanation: 'Borderline relevance, escalate to reviewer.',
        supportingQuote: 'Quoted evidence line',
        isManualOverride: true,
      }),
    ).toEqual({
      sourceId: 'src-1',
      decision: 'review',
      aiReason: 'Borderline relevance, escalate to reviewer.',
      supportingQuote: 'Quoted evidence line',
      manualOverride: true,
      screenerNotes: '',
    })
  })
})