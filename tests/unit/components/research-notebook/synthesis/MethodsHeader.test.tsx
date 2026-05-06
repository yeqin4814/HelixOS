// @vitest-environment jsdom
'use client'

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import MethodsHeader from '@/components/features/research-notebook/synthesis/MethodsHeader'

// Mock server actions
vi.mock('@/lib/actions/research/screening-actions', () => ({
  rerunSynthesisFromScreening: vi.fn(async (notebookId, screeningState) => ({
    success: true,
    data: {
      synthesisId: 'syn-new',
    },
  })),
}))

describe('MethodsHeader Component (TDD)', () => {
  const mockMethodsSnapshot = {
    searchQuery: 'effect of metformin on weight loss',
    includedSourceIds: ['src-1', 'src-3', 'src-5'],
    excludedSourceIds: ['src-2', 'src-4', 'src-6', 'src-7'],
    lastRerunAt: new Date('2025-01-15T10:30:00Z'),
    rerunCount: 2,
    screener: 'Dr. Sarah Chen',
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  // TDD Tests
  it('test_methods_header_displays_query', () => {
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
      />
    )
    expect(screen.getByText(/metformin/i)).toBeInTheDocument()
  })

  it('test_methods_header_shows_counts', () => {
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
      />
    )
    expect(screen.getByText(/3/)).toBeInTheDocument()
    expect(screen.getByText(/4/)).toBeInTheDocument()
  })

  it('test_rerun_button_exists', () => {
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={mockMethodsSnapshot}
        onRerunComplete={() => {}}
      />
    )
    const rerunButton = screen.getByRole('button', { name: /rerun/i })
    expect(rerunButton).toBeInTheDocument()
  })

  it('test_methods_header_handles_no_snapshot', () => {
    render(
      <MethodsHeader
        notebookId="nb-1"
        methodsSnapshot={null}
        onRerunComplete={() => {}}
      />
    )
    expect(screen.getByText(/no screening decisions/i)).toBeInTheDocument()
  })
})
