// @vitest-environment jsdom

import React from 'react'
import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.ComponentProps<'div'>) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

vi.mock('@/components/features/research-notebook/DiscoveryGrid', () => ({
  DiscoveryGrid: () => <div data-testid="discovery-grid" />,
}))

vi.mock('@/components/features/research-notebook/KnowledgeGraph', () => ({
  KnowledgeGraph: () => <div data-testid="knowledge-graph" />,
}))

vi.mock('@/components/features/research-notebook/screening/ScreeningSurface', () => ({
  default: ({ notebookId }: { notebookId: string }) => (
    <div data-testid="screening-surface">mock screening for {notebookId}</div>
  ),
}))

import { ReviewTab } from '@/components/features/research-notebook/tabs/ReviewTab'

describe('ReviewTab screening integration', () => {
  it('renders the screening surface for the active notebook', () => {
    render(
      <ReviewTab
        activeNotebook={{
          id: 'nb-1',
          name: 'Notebook One',
          findings: [],
        } as any}
        notebooks={[]}
        selectFinding={vi.fn()}
        workbenchView="grid"
        setWorkbenchView={vi.fn()}
        onNavigateToSynthesize={vi.fn()}
        onNavigateToDiscover={vi.fn()}
      />,
    )

    expect(screen.getByTestId('screening-surface')).toHaveTextContent('mock screening for nb-1')
  })
})