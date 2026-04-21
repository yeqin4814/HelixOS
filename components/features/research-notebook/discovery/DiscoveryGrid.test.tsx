import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import React from 'react'
import { DiscoveryGrid } from '../DiscoveryGrid'

// Mock sub-components
vi.mock('./DiscoveryEmptyState', () => ({
  DiscoveryEmptyState: () => <div data-testid="empty-state">No results found</div>
}))

vi.mock('./DiscoveryLoadingState', () => ({
  DiscoveryLoadingState: () => <div data-testid="loading-skeletons">Loading skeletons...</div>
}))

vi.mock('./FindingCard', () => ({
  FindingCard: ({ finding }: any) => <div data-testid={`finding-${finding.id}`}>{finding.title}</div>
}))

vi.mock('./DiscoveryFeedControls', () => ({
  DiscoveryFeedControls: () => <div data-testid="feed-controls">Controls</div>
}))

describe('DiscoveryGrid', () => {
  const mockFinding = {
    id: '1',
    title: 'Test Finding',
    type: 'publication',
    source: 'PubMed',
    year: 2024,
    relevance: 0.9,
    findings: 'Test clinical findings',
    entities: ['Target A']
  }

  const defaultProps: any = {
    results: [],
    selectedIds: [],
    onToggleSelection: vi.fn(),
    onBulkCollect: vi.fn(),
    isSearching: false,
    onCollect: vi.fn(),
    notebooks: [],
    onNewNotebook: vi.fn(),
    onFindingSelect: vi.fn(),
    onFeedback: vi.fn()
  }

  it('should render loading state when isSearching is true and results are empty', () => {
    render(<DiscoveryGrid {...defaultProps} isSearching={true} />)
    
    expect(screen.getByTestId('loading-skeletons')).toBeInTheDocument()
    expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument()
  })

  it('should render empty state when results are empty and not searching', () => {
    render(<DiscoveryGrid {...defaultProps} isSearching={false} />)
    
    expect(screen.getByTestId('empty-state')).toBeInTheDocument()
    expect(screen.queryByTestId('loading-skeletons')).not.toBeInTheDocument()
  })

  it('should render findings when results are available', () => {
    render(<DiscoveryGrid {...defaultProps} results={[mockFinding]} />)
    
    expect(screen.getByTestId('finding-1')).toBeInTheDocument()
    expect(screen.getByTestId('feed-controls')).toBeInTheDocument()
  })

  it('should STILL render loading skeletons when isSearching is true, even if results are available (TDD Goal)', () => {
    // This is the failing test case we want to fix
    render(<DiscoveryGrid {...defaultProps} isSearching={true} results={[mockFinding]} />)
    
    expect(screen.getByTestId('loading-skeletons')).toBeInTheDocument()
    // In current implementation, this would fail because it would show the findings instead
  })
})
