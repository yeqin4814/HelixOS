'use client'

import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MethodsHeader from './MethodsHeader'

// Mock server actions
vi.mock('@/lib/actions/research/screening-actions', () => ({
  rerunSynthesisFromScreening: vi.fn(async (notebookId, screeningState) => {
    void notebookId
    void screeningState
    return {
      success: true,
      data: {
        synthesisId: 'syn-new',
        changes: {
          added: ['src-4'],
          removed: ['src-2'],
        },
      },
    }
  }),
}))

describe('MethodsHeader', () => {
  const mockMethodsSnapshot = {
    searchQuery: 'effect of metformin on weight loss',
    includedSourceIds: ['src-1', 'src-3', 'src-5'],
    excludedSourceIds: ['src-2', 'src-4', 'src-6', 'src-7'],
    lastRerunAt: new Date('2025-01-15T10:30:00Z'),
    rerunCount: 2,
    screener: 'Dr. Sarah Chen',
  }

  // ===== DISPLAY TESTS =====

  it('test_methods_header_displays_query', () => {
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
      />
    )

    expect(screen.getByText('Effect of metformin on weight loss')).toBeInTheDocument()
    expect(screen.getByText(/searched:/i)).toBeInTheDocument()
  })

  it('test_methods_header_shows_counts', () => {
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
      />
    )

    // Verify counts are displayed
    expect(screen.getByText(/3.*included/i)).toBeInTheDocument()
    expect(screen.getByText(/4.*excluded/i)).toBeInTheDocument()
  })

  it('test_methods_header_shows_timestamp', () => {
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
      />
    )

    // Verify timestamp is shown in human-readable format
    expect(screen.getByText(/January 15.*2025/i)).toBeInTheDocument()
    expect(screen.getByText(/rerun 2 times/i)).toBeInTheDocument()
  })

  it('test_methods_header_shows_screener_info', () => {
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
      />
    )

    expect(screen.getByText(/Dr\. Sarah Chen/)).toBeInTheDocument()
  })

  // ===== RERUN CONTROL TESTS =====

  it('test_rerun_button_exists', () => {
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
      />
    )

    const rerunButton = screen.getByRole('button', { name: /rerun synthesis/i })
    expect(rerunButton).toBeInTheDocument()
  })

  it('test_rerun_button_is_prominent', () => {
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
      />
    )

    const rerunButton = screen.getByRole('button', { name: /rerun synthesis/i })
    // Verify it's a primary button with appropriate styling
    expect(rerunButton).toHaveClass(/bg-primary|primary/)
  })

  it('test_rerun_button_shows_source_delta_preview', async () => {
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
      />
    )

    const rerunButton = screen.getByRole('button', { name: /rerun synthesis/i })

    // Hover or focus to show tooltip/preview
    await userEvent.hover(rerunButton)

    await waitFor(() => {
      // Should show that this will trigger a new synthesis run
      expect(screen.getByText(/will regenerate synthesis/i)).toBeInTheDocument()
    })
  })

  // ===== INTERACTION TESTS =====

  it('test_rerun_button_triggers_action', async () => {
    const user = userEvent.setup()
    const onRerunComplete = vi.fn()

    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={onRerunComplete}
      />
    )

    const rerunButton = screen.getByRole('button', { name: /rerun synthesis/i })
    await user.click(rerunButton)

    // Verify loading state is shown
    expect(screen.getByText(/regenerating/i)).toBeInTheDocument()

    // Wait for async action to complete
    await waitFor(() => {
      expect(onRerunComplete).toHaveBeenCalled()
    })
  })

  it('test_rerun_shows_confirmation_dialog', async () => {
    const user = userEvent.setup()

    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={{
          ...mockMethodsSnapshot,
          excludedSourceIds: ['src-2', 'src-4'], // Smaller exclusion set
        }}
        onRerunComplete={() => {}}
      />
    )

    const rerunButton = screen.getByRole('button', { name: /rerun synthesis/i })
    await user.click(rerunButton)

    // Verify confirmation dialog is shown
    await waitFor(() => {
      expect(screen.getByText(/confirm synthesis rerun/i)).toBeInTheDocument()
    })

    // Verify dialog shows what will change
    expect(screen.getByText(/based on screened sources/i)).toBeInTheDocument()
  })

  it('test_methods_header_shows_source_set_delta', () => {
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
        showDelta={true}
      />
    )

    // Verify delta information is displayed
    expect(screen.getByText(/3 sources included/i)).toBeInTheDocument()
    expect(screen.getByText(/4 sources excluded/i)).toBeInTheDocument()
  })

  it('test_methods_header_compact_layout', () => {
    const { container } = render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
        compact={true}
      />
    )

    // Verify compact layout is used
    expect(container.querySelector('.methods-header-compact')).toBeInTheDocument()
  })

  it('test_methods_header_expands_to_full_details', async () => {
    const user = userEvent.setup()
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
        compact={true}
      />
    )

    // Click to expand
    const expandButton = screen.getByRole('button', { name: /show methods/i })
    await user.click(expandButton)

    // Verify expanded view shows all details
    await waitFor(() => {
      expect(screen.getByText(/Dr\. Sarah Chen/)).toBeInTheDocument()
    })
  })

  it('test_methods_header_handles_no_snapshot', () => {
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={null}
        onRerunComplete={() => {}}
      />
    )

    // Should show a "run screening first" message
    expect(screen.getByText(/no screening decisions yet/i)).toBeInTheDocument()
  })

  it('test_methods_header_updates_on_prop_change', async () => {
    const { rerender } = render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
      />
    )

    expect(screen.getByText(/3.*included/i)).toBeInTheDocument()

    // Update props with new snapshot
    const updatedSnapshot = {
      ...mockMethodsSnapshot,
      includedSourceIds: ['src-1', 'src-3', 'src-5', 'src-8'], // Now 4 included
      excludedSourceIds: ['src-2', 'src-4', 'src-6'], // Now 3 excluded
    }

    rerender(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={updatedSnapshot}
        onRerunComplete={() => {}}
      />
    )

    // Verify counts updated
    expect(screen.getByText(/4.*included/i)).toBeInTheDocument()
    expect(screen.getByText(/3.*excluded/i)).toBeInTheDocument()
  })
})
