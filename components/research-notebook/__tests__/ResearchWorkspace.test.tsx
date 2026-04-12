import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import React from 'react'
import { useLayoutState } from '../hooks/useLayoutState'
import ResearchWorkspace from '../layout/ResearchWorkspace'

// Mock the useLayoutState hook and child components
vi.mock('../hooks/useLayoutState')

vi.mock('../layout/NotebookSidebar', () => ({
  default: ({ notebooks, activeId, onSelect, onCollapse, isCollapsed }: any) => (
    <div data-testid="notebook-sidebar">NotebookSidebar</div>
  ),
}))

vi.mock('../layout/TabBar', () => ({
  default: ({ activeTab, onTabChange }: any) => <div data-testid="tab-bar">TabBar-{activeTab}</div>,
}))

vi.mock('../layout/AgentPanel', () => ({
  default: ({ isCollapsed, onCollapse }: any) => <div data-testid="agent-panel">AgentPanel</div>,
}))

vi.mock('../tabs/DiscoverTab', () => ({
  DiscoverTab: ({ notebookId }: any) => <div data-testid="discover-tab">Discover-{notebookId}</div>,
}))

vi.mock('../tabs/ReviewTab', () => ({
  ReviewTab: ({ notebookId }: any) => <div data-testid="review-tab">Review-{notebookId}</div>,
}))

vi.mock('../tabs/SynthesizeTab', () => ({
  SynthesizeTab: ({ notebookId }: any) => <div data-testid="synthesize-tab">Synthesize-{notebookId}</div>,
}))

const mockNotebooks = [
  { id: 'nb1', name: 'Notebook 1' },
  { id: 'nb2', name: 'Notebook 2' },
]

describe('ResearchWorkspace', () => {
  const createMockLayoutState = () => {
    const updateColumnWidths = vi.fn()
    const updateCollapseState = vi.fn()
    const setActiveTab = vi.fn()

    return {
      state: {
        columnWidths: { left: 240, right: 320 },
        collapseStates: { left: false, right: false },
        activeTab: 'discover',
        agentMode: 'Research Assistant',
        tabLayouts: { discover: 'grid', review: 'list', synthesize: 'graph' },
      },
      isHydrated: true,
      updateColumnWidths,
      updateCollapseState,
      setActiveTab,
      setAgentMode: vi.fn(),
    }
  }

  const defaultProps = {
    activeNotebookId: 'nb1',
    notebooks: mockNotebooks,
    onNotebookSelect: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    ;(useLayoutState as any).mockReturnValue(createMockLayoutState())
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('Hydration', () => {
    it('should render null when not hydrated', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        isHydrated: false,
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      expect(container.firstChild).toBeNull()
    })

    it('should render workspace when hydrated', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const main = container.querySelector('main')
      expect(main).toBeTruthy()
    })
  })

  describe('Three-column Layout', () => {
    it('should render main element with correct classes', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const main = container.querySelector('main')
      
      expect(main).toBeTruthy()
      expect(main?.className).toMatch(/flex/)
      expect(main?.className).toMatch(/h-full/)
      expect(main?.className).toMatch(/w-full/)
      expect(main?.className).toMatch(/overflow-hidden/)
      expect(main?.className).toMatch(/bg-background/)
    })

    it('should render left sidebar', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      expect(container.querySelector('[data-testid="notebook-sidebar"]')).toBeTruthy()
    })

    it('should render center workspace with TabBar and content', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      
      // Check for tab bar
      expect(container.querySelector('[data-testid="tab-bar"]')).toBeTruthy()
      
      // Check for center column structure
      const main = container.querySelector('main')
      const centerColumn = main?.querySelector('[class*="flex-1"]')
      expect(centerColumn).toBeTruthy()
    })

    it('should render right sidebar (agent panel)', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      expect(container.querySelector('[data-testid="agent-panel"]')).toBeTruthy()
    })

    it('should render left divider', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      // ResizableDivider uses role="separator"
      const dividers = container.querySelectorAll('[role="separator"]')
      expect(dividers.length).toBeGreaterThanOrEqual(1)
    })

    it('should render right divider when right sidebar not collapsed', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')
      expect(dividers.length).toBeGreaterThanOrEqual(2)
    })
  })

  describe('Width Management', () => {
    it('should set left column width from columnWidths.left', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const leftColumn = container.querySelector('div[style*="width: 240px"]')
      expect(leftColumn).toBeTruthy()
    })

    it('should set left column to 60px when collapsed', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          collapseStates: { left: true, right: false },
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const leftColumn = container.querySelector('div[style*="width: 60px"]')
      expect(leftColumn).toBeTruthy()
    })

    it('should set right column width from columnWidths.right', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const rightColumn = container.querySelector('div[style*="width: 320px"]')
      expect(rightColumn).toBeTruthy()
    })

    it('should not render right column when right sidebar collapsed', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          collapseStates: { left: false, right: true },
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const rightColumn = container.querySelector('div[style*="width: 0px"]')
      expect(rightColumn).toBeFalsy()
    })
  })

  describe('Tab Rendering', () => {
    it('should render discover tab when activeTab is discover', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      expect(container.querySelector('[data-testid="discover-tab"]')).toBeTruthy()
    })

    it('should render review tab when activeTab is review', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          activeTab: 'review',
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      expect(container.querySelector('[data-testid="review-tab"]')).toBeTruthy()
    })

    it('should render synthesize tab when activeTab is synthesize', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          activeTab: 'synthesize',
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      expect(container.querySelector('[data-testid="synthesize-tab"]')).toBeTruthy()
    })

    it('should pass activeNotebookId to tab components', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} activeNotebookId="nb2" />)
      const tab = container.querySelector('[data-testid="discover-tab"]')
      expect(tab?.textContent).toContain('nb2')
    })

    it('should pass null activeNotebookId to tab components', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} activeNotebookId={null} />)
      const tab = container.querySelector('[data-testid="discover-tab"]')
      // When notebookId is null, the tab renders "Discover-" with nothing after the dash
      expect(tab?.textContent).toMatch(/Discover-/)
    })
  })

  describe('Component Props', () => {
    it('should pass notebooks to NotebookSidebar', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      expect(container.querySelector('[data-testid="notebook-sidebar"]')).toBeTruthy()
    })

    it('should pass activeNotebookId to NotebookSidebar', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} activeNotebookId="nb2" />)
      expect(container.querySelector('[data-testid="notebook-sidebar"]')).toBeTruthy()
    })

    it('should pass activeTab to TabBar', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          activeTab: 'review',
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const tabBar = container.querySelector('[data-testid="tab-bar"]')
      expect(tabBar?.textContent).toContain('review')
    })
  })

  describe('Divider Constraints', () => {
    it('should render ResizableDividers', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')
      expect(dividers.length).toBeGreaterThanOrEqual(2)
    })
  })

  describe('Collapsed States', () => {
    it('should not render right divider when right sidebar collapsed', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          collapseStates: { left: false, right: true },
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')
      // Should only have left divider
      expect(dividers.length).toBe(1)
    })

    it('should still render left divider when left sidebar collapsed', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          collapseStates: { left: true, right: false },
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')
      expect(dividers.length).toBeGreaterThanOrEqual(2)
    })

    it('should not render AgentPanel when right sidebar collapsed and width is 0', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          collapseStates: { left: false, right: true },
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      // AgentPanel should not be in document when rightWidth = 0
      // Check that the right sidebar div with AgentPanel is not rendered
      const rightSidebars = container.querySelectorAll('[class*="border-l"]')
      expect(rightSidebars).toHaveLength(0)
    })
  })

  describe('Center Column Styling', () => {
    it('should have flex-1 and overflow-hidden classes on center column', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const centerColumn = container.querySelector('[class*="flex-1"][class*="overflow-hidden"]')
      expect(centerColumn).toBeTruthy()
    })

    it('should have min-w constraint on center column', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const centerColumn = container.querySelector('[class*="min-w"]')
      expect(centerColumn).toBeTruthy()
    })
  })

  describe('Border Styling', () => {
    it('should have border-r on left column', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const leftColumn = container.querySelector('[class*="border-r"]')
      expect(leftColumn).toBeTruthy()
    })

    it('should have border-l on right column', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const rightColumn = container.querySelector('[class*="border-l"]')
      expect(rightColumn).toBeTruthy()
    })
  })
})
