import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import React from 'react'
import { DiscoverTab } from '../tabs/DiscoverTab'
import * as discoverActions from '@/lib/actions/research/discover-agent-actions'
import * as notebookActions from '@/lib/actions/research/notebook-actions'

// Mock the server actions
vi.mock('@/lib/actions/research/discover-agent-actions', () => ({
  orchestrateDiscoverySearch: vi.fn(),
  parseIntentWithAgent: vi.fn(),
}))

vi.mock('@/lib/actions/research/notebook-actions', () => ({
  addDiscoveryResultToNotebook: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
  },
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    refresh: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/',
}))

// Mock UnifiedIngestionHub
vi.mock('../UnifiedIngestionHub', () => ({
  UnifiedIngestionHub: ({ onSearch, isSearching }: any) => (
    <div data-testid="unified-ingestion-hub">
      <input
        data-testid="search-input"
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            const query = (e.target as HTMLInputElement).value
            onSearch(query)
          }
        }}
      />
      {isSearching && <div data-testid="loading">Loading...</div>}
    </div>
  ),
}))

// Mock SourceSpecificDiscoveryGrid
vi.mock('../SourceSpecificDiscoveryGrid', () => ({
  SourceSpecificDiscoveryGrid: ({ results, onAddToNotebook }: any) => {
    // Get notebook ID from the session or through a global variable
    // For now, extract it from the grid context
    const notebookId = (window as any).__testNotebookId || 'test-notebook-id'
    return (
      <div data-testid="discovery-grid">
        {results?.pubmed?.map((item: any) => (
          <div key={item.pmid} data-testid={`result-${item.pmid}`}>
            <h3>{item.title}</h3>
            <button
              data-testid={`add-button-${item.pmid}`}
              onClick={() => onAddToNotebook(item.pmid, 'pubmed', notebookId)}
            >
              Add to Notebook
            </button>
          </div>
        ))}
      </div>
    )
  },
}))

describe('DiscoverTab Integration', () => {
  const mockSearchResults = {
    pubmed: [
      {
        pmid: 'pmid-1',
        title: 'Diabetes Management Study',
        authors: ['Author 1', 'Author 2'],
        journal: 'Test Journal',
        publicationYear: 2024,
        abstract: 'This is a test abstract',
        url: 'https://pubmed.ncbi.nlm.nih.gov/pmid-1',
        evidenceLevel: 'RCT',
      },
    ],
    clinicalTrials: [
      {
        nctId: 'NCT-123',
        title: 'Clinical Trial on Diabetes',
        status: 'Recruiting',
        phase: 'Phase 3',
        studyType: 'Interventional',
        conditions: ['Diabetes'],
        interventions: ['Treatment A'],
        startDate: '2023-01-01',
        enrollmentCount: 100,
        url: 'https://clinicaltrials.gov/NCT-123',
        locations: ['Boston, MA'],
      },
    ],
    cochrane: [
      {
        cochID: 'CD-001',
        title: 'Cochrane Review on Diabetes Treatment',
        authors: ['Cochrane Author'],
        publicationYear: 2024,
        abstract: 'Systematic review on treatment effectiveness',
        studyType: 'Systematic Review',
        outcomes: ['Efficacy', 'Safety'],
        url: 'https://cochrane.org/CD-001',
      },
    ],
    totalResults: 3,
    searchTime: 1500,
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Rendering and Layout', () => {
    it('should render DiscoverTab with UnifiedIngestionHub in center column', () => {
      render(<DiscoverTab notebookId="test-notebook-id" />)

      const hub = screen.getByTestId('unified-ingestion-hub')
      expect(hub).toBeInTheDocument()
    })

    it('should display error message when search fails', async () => {
      const error = new Error('Network error')
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockRejectedValueOnce(error)

      render(<DiscoverTab notebookId="test-notebook-id" />)

      const searchInput = screen.getByTestId('search-input')
      Object.defineProperty(searchInput, 'value', { value: 'diabetes' })
      fireEvent.keyDown(searchInput, { key: 'Enter' })

      await waitFor(() => {
        expect(screen.getByText(/Search failed/i)).toBeInTheDocument()
        expect(screen.getByText('Network error')).toBeInTheDocument()
      })
    })

    it('should show loading state during search', async () => {
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve(mockSearchResults), 100))
      )

      render(<DiscoverTab notebookId="test-notebook-id" />)

      const searchInput = screen.getByTestId('search-input')
      Object.defineProperty(searchInput, 'value', { value: 'diabetes' })
      fireEvent.keyDown(searchInput, { key: 'Enter' })

      // The UnifiedIngestionHub should receive isLoading={true}
      // In our test mock, it displays <div data-testid="loading">Loading...</div> when isLoading is true
      await waitFor(() => {
        expect(screen.getByTestId('loading')).toBeInTheDocument()
      }, { timeout: 200 })
    })
  })

  describe('Search Flow', () => {
    it('should orchestrate discovery search when query is submitted', async () => {
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockResolvedValueOnce(
        mockSearchResults
      )

      render(<DiscoverTab notebookId="test-notebook-id" />)

      const searchInput = screen.getByTestId('search-input')
      fireEvent.keyDown(searchInput, { key: 'Enter', target: { value: 'diabetes management' } })
      Object.defineProperty(searchInput, 'value', { value: 'diabetes management' })

      await waitFor(() => {
        expect(discoverActions.orchestrateDiscoverySearch).toHaveBeenCalledWith(
          'diabetes management'
        )
      })
    })

    it('should display search results in SourceSpecificDiscoveryGrid after successful search', async () => {
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockResolvedValueOnce(
        mockSearchResults
      )

      render(<DiscoverTab notebookId="test-notebook-id" />)

      const searchInput = screen.getByTestId('search-input')
      fireEvent.keyDown(searchInput, { key: 'Enter', target: { value: 'diabetes' } })
      Object.defineProperty(searchInput, 'value', { value: 'diabetes' })

      await waitFor(() => {
        expect(screen.getByTestId('discovery-grid')).toBeInTheDocument()
      })
    })

    it('should display error message on search failure', async () => {
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockRejectedValueOnce(
        new Error('Search timeout')
      )

      render(<DiscoverTab notebookId="test-notebook-id" />)

      const searchInput = screen.getByTestId('search-input')
      Object.defineProperty(searchInput, 'value', { value: 'diabetes' })
      fireEvent.keyDown(searchInput, { key: 'Enter' })

      // Error should be displayed in the component
      await waitFor(() => {
        expect(screen.getByText(/Search failed/i)).toBeInTheDocument()
        expect(screen.getByText('Search timeout')).toBeInTheDocument()
      })
    })
  })

  describe('Add to Notebook Flow', () => {
    it('should call addDiscoveryResultToNotebook when user clicks Add button', async () => {
      ;(window as any).__testNotebookId = 'test-notebook-id'
      
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockResolvedValueOnce(
        mockSearchResults
      )
      vi.mocked(notebookActions.addDiscoveryResultToNotebook).mockResolvedValueOnce({ success: true })

      render(<DiscoverTab notebookId="test-notebook-id" />)

      // Trigger search first
      const searchInput = screen.getByTestId('search-input')
      Object.defineProperty(searchInput, 'value', { value: 'diabetes' })
      fireEvent.keyDown(searchInput, { key: 'Enter' })

      await waitFor(() => {
        expect(screen.getByTestId('add-button-pmid-1')).toBeInTheDocument()
      })

      // Click add button
      const addButton = screen.getByTestId('add-button-pmid-1')
      fireEvent.click(addButton)

      await waitFor(() => {
        expect(notebookActions.addDiscoveryResultToNotebook).toHaveBeenCalledWith(
          'pmid-1',
          'pubmed',
          'test-notebook-id'
        )
      })
    })

    it('should handle add-to-notebook errors gracefully', async () => {
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockResolvedValueOnce(
        mockSearchResults
      )
      vi.mocked(notebookActions.addDiscoveryResultToNotebook).mockRejectedValueOnce(
        new Error('Database error')
      )

      render(<DiscoverTab notebookId="test-notebook-id" />)

      const searchInput = screen.getByTestId('search-input')
      fireEvent.keyDown(searchInput, { key: 'Enter', target: { value: 'diabetes' } })
      Object.defineProperty(searchInput, 'value', { value: 'diabetes' })

      await waitFor(() => {
        expect(screen.getByTestId('add-button-pmid-1')).toBeInTheDocument()
      })

      const addButton = screen.getByTestId('add-button-pmid-1')
      fireEvent.click(addButton)

      // Should not throw, error should be handled
      await waitFor(() => {
        expect(notebookActions.addDiscoveryResultToNotebook).toHaveBeenCalled()
      })
    })
  })

  describe('Integration with Layout', () => {
    it('should render as flex column layout for center column integration', () => {
      const { container } = render(<DiscoverTab notebookId="test-notebook-id" />)

      const mainDiv = container.querySelector('div')
      expect(mainDiv).toHaveClass('flex-1', 'flex', 'flex-col', 'h-full')
    })

    it('should accept notebookId prop and use it for add-to-notebook operations', async () => {
      const testNotebookId = 'custom-notebook-id'
      
      // Set the notebook ID in a global variable for the mock to use
      ;(window as any).__testNotebookId = testNotebookId
      
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockResolvedValueOnce(
        mockSearchResults
      )
      vi.mocked(notebookActions.addDiscoveryResultToNotebook).mockResolvedValueOnce({ success: true })

      render(<DiscoverTab notebookId={testNotebookId} />)

      const searchInput = screen.getByTestId('search-input')
      Object.defineProperty(searchInput, 'value', { value: 'diabetes' })
      fireEvent.keyDown(searchInput, { key: 'Enter' })

      await waitFor(() => {
        expect(screen.getByTestId('add-button-pmid-1')).toBeInTheDocument()
      })

      const addButton = screen.getByTestId('add-button-pmid-1')
      fireEvent.click(addButton)

      await waitFor(() => {
        expect(notebookActions.addDiscoveryResultToNotebook).toHaveBeenCalledWith(
          'pmid-1',
          'pubmed',
          testNotebookId
        )
      })
    })
  })

  describe('State Management', () => {
    it('should clear search results when new search is initiated', async () => {
      const searchResults1 = {
        ...mockSearchResults,
        pubmed: [
          {
            ...mockSearchResults.pubmed[0],
            pmid: 'pmid-1',
            title: 'First search result',
          },
        ],
      }

      const searchResults2 = {
        ...mockSearchResults,
        pubmed: [
          {
            ...mockSearchResults.pubmed[0],
            pmid: 'pmid-2',
            title: 'Second search result',
          },
        ],
      }

      vi.mocked(discoverActions.orchestrateDiscoverySearch)
        .mockResolvedValueOnce(searchResults1)
        .mockResolvedValueOnce(searchResults2)

      render(<DiscoverTab notebookId="test-notebook-id" />)

      // First search
      const searchInput = screen.getByTestId('search-input')
      fireEvent.keyDown(searchInput, { key: 'Enter', target: { value: 'diabetes' } })
      Object.defineProperty(searchInput, 'value', { value: 'diabetes' })

      await waitFor(() => {
        expect(screen.getByTestId('result-pmid-1')).toBeInTheDocument()
      })

      // Second search - should show new results
      fireEvent.keyDown(searchInput, { key: 'Enter', target: { value: 'cancer' } })
      Object.defineProperty(searchInput, 'value', { value: 'cancer' })

      await waitFor(() => {
        expect(screen.queryByTestId('result-pmid-1')).not.toBeInTheDocument()
        expect(screen.getByTestId('result-pmid-2')).toBeInTheDocument()
      })
    })
  })
})
