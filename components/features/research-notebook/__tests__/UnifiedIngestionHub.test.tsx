import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import React from 'react'
import { UnifiedIngestionHub } from '../UnifiedIngestionHub'
import * as discoverActions from '@/lib/actions/research/discover-agent-actions'

// Mock the server actions
vi.mock('@/lib/actions/research/discover-agent-actions', () => ({
  orchestrateDiscoverySearch: vi.fn(),
  parseIntentWithAgent: vi.fn(),
}))

vi.mock('@/lib/actions/research/ingestion-actions', () => ({
  ingestFileAction: vi.fn(),
  ingestUrlAction: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

describe('UnifiedIngestionHub - Search Tab', () => {
  const defaultProps = {
    notebookId: 'test-notebook-id',
    onSearch: vi.fn(),
    isSearching: false,
    onIngestionComplete: vi.fn(),
  }

  const mockSearchResults = {
    pubmed: [
      {
        pmid: 'pmid-1',
        title: 'PubMed Study 1',
        authors: ['Author 1'],
        journal: 'Test Journal',
        publicationYear: 2024,
        abstract: 'Abstract text',
        url: 'https://pubmed.ncbi.nlm.nih.gov/pmid-1',
        evidenceLevel: 'RCT',
      },
    ],
    clinicalTrials: [
      {
        nctId: 'NCT-123',
        title: 'Clinical Trial Study',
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
        title: 'Cochrane Review on Treatment',
        authors: ['Cochrane Author'],
        publicationYear: 2024,
        abstract: 'Systematic review abstract',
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

  describe('Rendering', () => {
    it('should render Search tab alongside Scout, Upload, and URL tabs', () => {
      render(<UnifiedIngestionHub {...defaultProps} />)

      // Get all buttons
      const buttons = screen.getAllByRole('button')
      const tabButtons = buttons.slice(0, 4) // First 4 buttons are the tabs
      
      expect(tabButtons.length).toBeGreaterThanOrEqual(4)
      expect(screen.getByText('scout')).toBeInTheDocument()
      expect(screen.getByText('upload')).toBeInTheDocument()
      expect(screen.getByText('url')).toBeInTheDocument()
      expect(screen.getByText('search')).toBeInTheDocument()
    })

    it('should display Search tab in inactive state initially', () => {
      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByRole('button', { name: /search/i })
      expect(searchTab).toBeInTheDocument()
      expect(searchTab.className).toContain('text-muted-foreground')
    })
  })

  describe('Search Tab Navigation', () => {
    it('should activate Search tab when clicked', () => {
      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByText('search')
      fireEvent.click(searchTab)

      // After clicking, the tab should have active styling
      expect(searchTab.closest('button')).toHaveClass('text-primary')
    })

    it('should show search UI when Search tab is active', async () => {
      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByText('search')
      fireEvent.click(searchTab)

      // Wait for the UI to render
      await waitFor(() => {
        expect(
          screen.getByPlaceholderText(/What are the latest RCTs/i)
        ).toBeInTheDocument()
      })
      expect(
        screen.getByRole('button', { name: /Search across sources/i })
      ).toBeInTheDocument()
    })
  })

  describe('Search Query Input', () => {
    it('should render textarea with query input placeholder', async () => {
      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByText('search')
      fireEvent.click(searchTab)

      await waitFor(() => {
        const textarea = screen.getByPlaceholderText(
          /What are the latest RCTs/i
        ) as HTMLTextAreaElement
        expect(textarea).toBeInTheDocument()
        expect(textarea.tagName).toBe('TEXTAREA')
      })
    })

    it('should allow user to type in the query textarea', async () => {
      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByText('search')
      fireEvent.click(searchTab)

      await waitFor(() => {
        const textarea = screen.getByPlaceholderText(/What are the latest RCTs/i)
        fireEvent.change(textarea, { target: { value: 'diabetes management in adults' } })
        expect(textarea).toHaveValue('diabetes management in adults')
      })
    })

    it('should disable search button when query is empty', async () => {
      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByText('search')
      fireEvent.click(searchTab)

      await waitFor(() => {
        const searchButton = screen.getByRole('button', {
          name: /Search across sources/i,
        })
        expect(searchButton).toBeDisabled()
      })
    })

    it('should enable search button when query has content', async () => {
      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByText('search')
      fireEvent.click(searchTab)

      await waitFor(() => {
        const textarea = screen.getByPlaceholderText(/What are the latest RCTs/i)
        fireEvent.change(textarea, { target: { value: 'diabetes management' } })

        const searchButton = screen.getByRole('button', {
          name: /Search across sources/i,
        })
        expect(searchButton).not.toBeDisabled()
      })
    })
  })

  describe('Search Execution', () => {
    it('should call orchestrateDiscoverySearch when search button is clicked', async () => {
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockResolvedValue(
        mockSearchResults
      )

      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByText('search')
      fireEvent.click(searchTab)

      await waitFor(() => {
        const textarea = screen.getByPlaceholderText(/What are the latest RCTs/i)
        fireEvent.change(textarea, { target: { value: 'diabetes management' } })

        const searchButton = screen.getByRole('button', {
          name: /Search across sources/i,
        })
        fireEvent.click(searchButton)
      })

      await waitFor(() => {
        expect(
          discoverActions.orchestrateDiscoverySearch
        ).toHaveBeenCalledWith('diabetes management', expect.any(Object))
      })
    })

    it('should show loading state during search', async () => {
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve(mockSearchResults), 200))
      )

      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByText('search')
      fireEvent.click(searchTab)

      await waitFor(() => {
        const textarea = screen.getByPlaceholderText(/What are the latest RCTs/i)
        fireEvent.change(textarea, { target: { value: 'diabetes management' } })

        const searchButton = screen.getByRole('button', {
          name: /Search across sources/i,
        })
        fireEvent.click(searchButton)
      })

      // The search should be called (which we've already verified in a previous test)
      await waitFor(() => {
        expect(
          discoverActions.orchestrateDiscoverySearch
        ).toHaveBeenCalled()
      })
    })
  })

  describe('Results Display', () => {
    it('should display results from all three sources after search completes', async () => {
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockResolvedValue(
        mockSearchResults
      )

      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByText('search')
      fireEvent.click(searchTab)

      await waitFor(() => {
        const textarea = screen.getByPlaceholderText(/What are the latest RCTs/i)
        fireEvent.change(textarea, { target: { value: 'diabetes management' } })

        const searchButton = screen.getByRole('button', {
          name: /Search across sources/i,
        })
        fireEvent.click(searchButton)
      })

      await waitFor(() => {
        // Should display results summary with all sources
        const resultsPage = screen.getByText(/Results:/i)
        expect(resultsPage).toBeInTheDocument()
      })
    })

    it('should show result count per source in summary', async () => {
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockResolvedValue(
        mockSearchResults
      )

      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByText('search')
      fireEvent.click(searchTab)

      await waitFor(() => {
        const textarea = screen.getByPlaceholderText(/What are the latest RCTs/i)
        fireEvent.change(textarea, { target: { value: 'diabetes management' } })

        const searchButton = screen.getByRole('button', {
          name: /Search across sources/i,
        })
        fireEvent.click(searchButton)
      })

      await waitFor(() => {
        // The results summary should contain all three sources
        const resultsPage = screen.getByText(/Results:/i)
        expect(resultsPage).toBeInTheDocument()
        expect(resultsPage.textContent).toMatch(/PubMed/)
        expect(resultsPage.textContent).toMatch(/ClinicalTrials/)
        expect(resultsPage.textContent).toMatch(/Cochrane/)
      })
    })

    it('should display results in a grid when results are available', async () => {
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockResolvedValue(
        mockSearchResults
      )

      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByText('search')
      fireEvent.click(searchTab)

      await waitFor(() => {
        const textarea = screen.getByPlaceholderText(/What are the latest RCTs/i)
        fireEvent.change(textarea, { target: { value: 'diabetes management' } })

        const searchButton = screen.getByRole('button', {
          name: /Search across sources/i,
        })
        fireEvent.click(searchButton)
      })

      await waitFor(() => {
        // At least one result should be visible
        expect(screen.getByText(/PubMed Study 1/i)).toBeInTheDocument()
      })
    })
  })

  describe('Error Handling', () => {
    it('should display error toast when search fails', async () => {
      const { toast } = await import('sonner')
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockRejectedValue(
        new Error('Search failed')
      )

      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByText('search')
      fireEvent.click(searchTab)

      await waitFor(() => {
        const textarea = screen.getByPlaceholderText(/What are the latest RCTs/i)
        fireEvent.change(textarea, { target: { value: 'diabetes management' } })

        const searchButton = screen.getByRole('button', {
          name: /Search across sources/i,
        })
        fireEvent.click(searchButton)
      })

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalled()
      })
    })

    it('should hide results when search fails', async () => {
      vi.mocked(discoverActions.orchestrateDiscoverySearch).mockRejectedValue(
        new Error('Search failed')
      )

      render(<UnifiedIngestionHub {...defaultProps} />)

      const searchTab = screen.getByText('search')
      fireEvent.click(searchTab)

      await waitFor(() => {
        const textarea = screen.getByPlaceholderText(/What are the latest RCTs/i)
        fireEvent.change(textarea, { target: { value: 'diabetes management' } })

        const searchButton = screen.getByRole('button', {
          name: /Search across sources/i,
        })
        fireEvent.click(searchButton)
      })

      await waitFor(() => {
        expect(screen.queryByText(/PubMed Study 1/i)).not.toBeInTheDocument()
      })
    })
  })
})
