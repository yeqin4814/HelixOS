'use client'

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ScreeningSurface from './ScreeningSurface'
import { useScreeningStore } from '@/lib/stores/screening-store'
import { saveScreeningDecision } from '@/lib/actions/research/screening-actions'

// Mock the store
vi.mock('@/lib/stores/screening-store', () => ({
  useScreeningStore: vi.fn(),
}))

// Mock server action
vi.mock('@/lib/actions/research/screening-actions', () => ({
  saveScreeningDecision: vi.fn(async (decision) => ({
    success: true,
    data: decision,
  })),
}))

describe('ScreeningSurface', () => {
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
      {
        sourceId: 'src-2',
        sourceType: 'pmc',
        relevanceScore: 1.8,
        decision: 'excluded',
        aiReason: 'Different population',
        supportingQuote: 'This study was conducted in dogs, not humans',
        manualOverride: false,
        screenerNotes: '',
      },
      {
        sourceId: 'src-3',
        sourceType: 'pubmed',
        relevanceScore: 3.0,
        decision: 'review',
        aiReason: 'Unclear if meets inclusion criteria',
        supportingQuote: 'The population includes both eligible and ineligible participants',
        manualOverride: false,
        screenerNotes: '',
      },
    ],
    updateDecision: vi.fn(),
    clearScreening: vi.fn(),
  }

  beforeEach(() => {
    vi.mocked(useScreeningStore).mockReturnValue(mockStore)
    vi.clearAllMocks()
  })

  // ===== RENDERING & DISPLAY TESTS =====
  
  it('test_screening_surface_renders', () => {
    const { container } = render(<ScreeningSurface notebookId="nb-1" />)
    expect(container).toBeInTheDocument()
  })

  it('test_screening_surface_displays_cards', () => {
    render(<ScreeningSurface notebookId="nb-1" />)
    
    const cards = screen.getAllByTestId(/^screening-card-/)
    expect(cards).toHaveLength(3)
  })

  it('test_screening_card_shows_quote', () => {
    render(<ScreeningSurface notebookId="nb-1" />)
    
    // Verify first card's quote is displayed
    expect(screen.getByText('This study examines the effect of intervention X on outcome Y')).toBeInTheDocument()
    
    // Verify second card's quote is displayed
    expect(screen.getByText('This study was conducted in dogs, not humans')).toBeInTheDocument()
  })

  it('test_screening_card_shows_recommendation', () => {
    render(<ScreeningSurface notebookId="nb-1" />)
    
    // Verify AI recommendations are shown
    expect(screen.getByText('Directly addresses PICO question')).toBeInTheDocument()
    expect(screen.getByText('Different population')).toBeInTheDocument()
    expect(screen.getByText('Unclear if meets inclusion criteria')).toBeInTheDocument()
  })

  // ===== INTERACTION TESTS =====

  it('test_screening_card_has_actions', () => {
    render(<ScreeningSurface notebookId="nb-1" />)
    
    const buttons = screen.getAllByRole('button', { 
      name: /^(Include|Exclude|Needs Review)$/ 
    })
    expect(buttons.length).toBeGreaterThanOrEqual(6) // At least 2 buttons per card × 3 cards
  })

  it('test_screening_card_handles_override', async () => {
    const user = userEvent.setup()
    render(<ScreeningSurface notebookId="nb-1" />)
    
    // Find the second card's "Include" button (currently excluded)
    const cardButtons = screen.getAllByRole('button', { name: 'Include' })
    
    // Click the "Include" button on the excluded card
    await user.click(cardButtons[1])
    
    // Verify updateDecision was called with the new decision
    await waitFor(() => {
      expect(mockStore.updateDecision).toHaveBeenCalledWith(
        expect.objectContaining({
          sourceId: 'src-2',
          decision: 'included',
        })
      )
    })
  })

  it('test_screening_card_shows_decision_state', () => {
    render(<ScreeningSurface notebookId="nb-1" />)
    
    // Verify visual indicators for different decision states
    const includedBadges = screen.getAllByText(/Included/i)
    const excludedBadges = screen.getAllByText(/Excluded/i)
    const reviewBadges = screen.getAllByText(/Needs Review/i)
    
    expect(includedBadges.length).toBeGreaterThan(0)
    expect(excludedBadges.length).toBeGreaterThan(0)
    expect(reviewBadges.length).toBeGreaterThan(0)
  })

  it('test_screening_surface_integration_with_store', () => {
    render(<ScreeningSurface notebookId="nb-1" />)
    
    // Verify store data is used to populate the surface
    expect(useScreeningStore).toHaveBeenCalled()
    
    // Verify all screening decisions are rendered
    mockStore.screeningState.forEach((decision) => {
      expect(screen.getByText(decision.supportingQuote)).toBeInTheDocument()
    })
  })

  it('persists reviewer overrides with the server screening payload shape', async () => {
    const user = userEvent.setup()
    render(<ScreeningSurface notebookId="nb-1" />)

    await user.click(screen.getAllByRole('button', { name: 'Exclude' })[0])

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

  it('test_screening_card_shows_manual_override_indicator', () => {
    const storeWithOverride = {
      ...mockStore,
      screeningState: [
        {
          ...mockStore.screeningState[0],
          manualOverride: true,
          screenerNotes: 'Manually overridden based on domain expertise',
        },
      ],
    }
    vi.mocked(useScreeningStore).mockReturnValue(storeWithOverride)
    
    render(<ScreeningSurface notebookId="nb-1" />)
    
    // Verify manual override indicator is shown
    expect(screen.getByTestId('manual-override-indicator-src-1')).toBeInTheDocument()
  })

  it('test_screening_surface_handles_empty_state', () => {
    const emptyStore = {
      ...mockStore,
      screeningState: [],
    }
    vi.mocked(useScreeningStore).mockReturnValue(emptyStore)
    
    render(<ScreeningSurface notebookId="nb-1" />)
    
    // Verify empty state message is shown
    expect(screen.getByText(/No screening decisions yet/i)).toBeInTheDocument()
  })

  it('test_screening_surface_preserves_scroll_position', async () => {
    const user = userEvent.setup()
    render(<ScreeningSurface notebookId="nb-1" />)
    
    const surfaceElement = screen.getByTestId('screening-surface-list')
    
    // Simulate scrolling
    fireEvent.scroll(surfaceElement, { top: 100 })
    expect(surfaceElement.scrollTop).toBe(100)
    
    // Update decision (cause re-render)
    await user.click(screen.getAllByRole('button', { name: 'Include' })[0])
    
    // Verify scroll position is preserved
    await waitFor(() => {
      expect(surfaceElement.scrollTop).toBe(100)
    })
  })

  it('test_screening_card_quote_truncation', () => {
    const storeWithLongQuote = {
      ...mockStore,
      screeningState: [
        {
          ...mockStore.screeningState[0],
          supportingQuote:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
        },
      ],
    }
    vi.mocked(useScreeningStore).mockReturnValue(storeWithLongQuote)
    
    render(<ScreeningSurface notebookId="nb-1" />)
    
    // Verify quote is shown (truncated if necessary)
    const quoteElement = screen.getByTestId('screening-card-quote-src-1')
    expect(quoteElement).toBeInTheDocument()
    
    // Verify long quotes are handled gracefully
    expect(quoteElement.textContent?.length).toBeGreaterThan(0)
  })
})
