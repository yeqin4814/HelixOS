// @vitest-environment jsdom
'use client'

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

// Mock the store FIRST, before any imports
const mockScreeningState = [
  {
    sourceId: 'src-1',
    decision: 'included',
    aiReason: 'Directly addresses PICO question',
    supportingQuote: 'This study examines the effect of intervention X on outcome Y',
    manualOverride: false,
    screenerNotes: '',
  },
  {
    sourceId: 'src-2',
    decision: 'excluded',
    aiReason: 'Different population',
    supportingQuote: 'This study was conducted in dogs, not humans',
    manualOverride: false,
    screenerNotes: '',
  },
]

vi.mock('@/lib/stores/screening-store', () => ({
  useScreeningStore: vi.fn((selector: (state: any) => any) => {
    const mockStore = {
      screeningState: mockScreeningState,
      updateDecision: vi.fn(),
      setScreeningState: vi.fn(),
      clearScreening: vi.fn(),
    }
    if (typeof selector === 'function') {
      return selector(mockStore)
    }
    return mockStore
  }),
}))

vi.mock('@/lib/actions/research/screening-actions', () => ({
  saveScreeningDecision: vi.fn(async (decision) => ({
    success: true,
    data: decision,
  })),
}))

// NOW import the component after mocks are set up
import ScreeningSurface from '@/components/features/research-notebook/screening/ScreeningSurface'

describe('ScreeningSurface Component (TDD)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // TDD Tests - GREEN phase
  it('test_screening_surface_renders', () => {
    const { container } = render(<ScreeningSurface notebookId="nb-1" />)
    expect(container).toBeInTheDocument()
  })

  it('test_screening_surface_displays_cards', () => {
    render(<ScreeningSurface notebookId="nb-1" />)
    const cards = screen.getAllByTestId(/^screening-card-/)
    expect(cards.length).toBeGreaterThanOrEqual(1)
  })

  it('test_screening_card_shows_quote', () => {
    render(<ScreeningSurface notebookId="nb-1" />)
    expect(screen.getByText(/This study examines/)).toBeInTheDocument()
  })

  it('test_screening_card_shows_recommendation', () => {
    render(<ScreeningSurface notebookId="nb-1" />)
    expect(screen.getByText(/Directly addresses PICO/)).toBeInTheDocument()
  })

  it('test_screening_card_has_actions', () => {
    render(<ScreeningSurface notebookId="nb-1" />)
    const buttons = screen.getAllByRole('button')
    expect(buttons.length).toBeGreaterThan(0)
  })

  it('test_screening_surface_integration_with_store', () => {
    render(<ScreeningSurface notebookId="nb-1" />)
    expect(screen.getByText(/This study examines/)).toBeInTheDocument()
    expect(screen.getByText(/Different population/)).toBeInTheDocument()
  })
})
