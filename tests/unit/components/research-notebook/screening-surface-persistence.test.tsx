// @vitest-environment jsdom

import React from 'react'
import '@testing-library/jest-dom/vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import ScreeningSurface from '@/components/features/research-notebook/screening/ScreeningSurface'
import { saveScreeningDecision } from '@/lib/actions/research/screening-actions'
import { useScreeningStore } from '@/lib/stores/screening-store'

vi.mock('@/lib/stores/screening-store', () => ({
  useScreeningStore: vi.fn(),
}))

vi.mock('@/lib/actions/research/screening-actions', () => ({
  saveScreeningDecision: vi.fn(async (decision) => ({
    success: true,
    data: decision,
  })),
}))

describe('ScreeningSurface persistence', () => {
  const mockStore = {
    screeningState: [
      {
        sourceId: 'src-1',
        sourceType: 'pubmed',
        relevanceScore: 4.5,
        decision: 'included',
        aiReason: 'Directly addresses PICO question',
        supportingQuote: 'This study examines the effect of intervention X on outcome Y',
        manualOverride: false,
        screenerNotes: '',
      },
    ],
    updateDecision: vi.fn(),
    setScreeningState: vi.fn(),
    clearScreening: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useScreeningStore).mockImplementation((selector: any) => selector(mockStore))
  })

  it('persists reviewer overrides with the server screening payload shape', async () => {
    const user = userEvent.setup()
    render(<ScreeningSurface notebookId="nb-1" />)

    await user.click(screen.getByRole('button', { name: 'Exclude' }))

    await waitFor(() => {
      expect(saveScreeningDecision).toHaveBeenCalledWith({
        notebookId: 'nb-1',
        sourceId: 'src-1',
        sourceType: 'pubmed',
        decision: 'exclude',
        relevanceScore: 4.5,
        supportingQuote: 'This study examines the effect of intervention X on outcome Y',
        explanation: 'Directly addresses PICO question',
      })
    })
  })
})