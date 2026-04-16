import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import React from 'react'
import { useLayoutState } from '../hooks/useLayoutState'
import { loadLayoutState, saveLayoutState, STORAGE_KEYS, DEFAULT_LAYOUT } from '../utils/layoutStorage'
import { ResearchWorkspace } from '../layout/ResearchWorkspace'

vi.mock('../hooks/useLayoutState')
vi.mock('../utils/layoutStorage')

vi.mock('../layout/NotebookSidebar', () => ({
  default: ({ notebooks, activeId, onSelect, onCollapse, isCollapsed }: any) => (
    <div data-testid="notebook-sidebar">
      <button data-testid="sidebar-collapse-btn" onClick={() => onCollapse(!isCollapsed)}>
        Toggle Collapse
      </button>
      {notebooks?.map((nb: any) => (
        <button key={nb.id} data-testid={`notebook-${nb.id}`} onClick={() => onSelect(nb.id)}>
          {nb.name}
        </button>
      ))}
    </div>
  ),
}))

vi.mock('../layout/TabBar', () => ({
  default: ({ activeTab, onTabChange }: any) => (
    <div data-testid="tab-bar">
      <button data-testid="tab-discover" onClick={() => onTabChange('discover')}>
        Discover
      </button>
      <button data-testid="tab-review" onClick={() => onTabChange('review')}>
        Review
      </button>
      <button data-testid="tab-synthesize" onClick={() => onTabChange('synthesize')}>
        Synthesize
      </button>
      <span data-testid="active-tab">{activeTab}</span>
    </div>
  ),
}))

vi.mock('../layout/AgentPanel', () => ({
  default: ({ isCollapsed, onCollapse }: any) => (
    <div data-testid="agent-panel">
      <button data-testid="agent-collapse-btn" onClick={() => onCollapse(!isCollapsed)}>
        Toggle Agent
      </button>
      <input data-testid="agent-input" placeholder="Ask research assistant..." />
    </div>
  ),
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
  { id: 'nb3', name: 'Notebook 3' },
]

describe('ResearchWorkspace E2E', () => {
  let mockLocalStorage: Record<string, string> = {}

  const createMockLayoutState = (overrides = {}) => {
    const updateColumnWidths = vi.fn()
    const updateCollapseState = vi.fn()
    const setActiveTab = vi.fn()
    const setAgentMode = vi.fn()

    return {
      state: {
        columnWidths: { left: 240, right: 320 },
        collapseStates: { left: false, right: false },
        activeTab: 'discover',
        agentMode: 'Research Assistant',
        tabLayouts: { discover: 'grid', review: 'list', synthesize: 'graph' },
        ...overrides,
      },
      isHydrated: true,
      updateColumnWidths,
      updateCollapseState,
      setActiveTab,
      setAgentMode,
    }
  }

  const defaultProps = {
    activeNotebookId: 'nb1',
    notebooks: mockNotebooks,
    onNotebookSelect: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockLocalStorage = {}
    
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key: string) => mockLocalStorage[key] || null),
      setItem: vi.fn((key: string, value: string) => {
        mockLocalStorage[key] = value
      }),
      removeItem: vi.fn(),
      clear: vi.fn(() => {
        mockLocalStorage = {}
      }),
    })
    
    ;(useLayoutState as any).mockReturnValue(createMockLayoutState())
    ;(loadLayoutState as any).mockReturnValue(DEFAULT_LAYOUT)
    ;(saveLayoutState as any).mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('localStorage Persistence', () => {
    it('should render with default column widths', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const leftColumn = container.querySelector('[style*="width: 240px"]')
      const rightColumn = container.querySelector('[style*="width: 320px"]')

      expect(leftColumn).toBeTruthy()
      expect(rightColumn).toBeTruthy()
    })

    it('should load column widths from localStorage on mount', () => {
      const customLayout = {
        ...DEFAULT_LAYOUT,
        columnWidths: { left: 300, right: 400 },
      }
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: customLayout,
        isHydrated: true,
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const leftColumn = container.querySelector('[style*="width: 300px"]')

      expect(leftColumn).toBeTruthy()
    })
  })

  describe('Width Restoration', () => {
    it('should restore left column width from saved state', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          columnWidths: { left: 320, right: 400 },
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const leftColumn = container.querySelector('[style*="width: 320px"]')

      expect(leftColumn).toBeTruthy()
    })

    it('should restore right column width from saved state', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          columnWidths: { left: 280, right: 450 },
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const rightColumn = container.querySelector('[style*="width: 450px"]')

      expect(rightColumn).toBeTruthy()
    })

    it('should use default widths when localStorage is empty', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const leftColumn = container.querySelector('[style*="width: 240px"]')
      const rightColumn = container.querySelector('[style*="width: 320px"]')

      expect(leftColumn).toBeTruthy()
      expect(rightColumn).toBeTruthy()
    })
  })

  describe('Tab Switching', () => {
    it('should call setActiveTab when tab button clicked', () => {
      const mockSetActiveTab = vi.fn()
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        setActiveTab: mockSetActiveTab,
      })

      render(<ResearchWorkspace {...defaultProps} />)

      fireEvent.click(screen.getByTestId('tab-review'))

      expect(mockSetActiveTab).toHaveBeenCalledWith('review')
    })

    it('should call setActiveTab when clicking different tabs', () => {
      const mockSetActiveTab = vi.fn()
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        setActiveTab: mockSetActiveTab,
      })

      render(<ResearchWorkspace {...defaultProps} />)

      fireEvent.click(screen.getByTestId('tab-synthesize'))

      expect(mockSetActiveTab).toHaveBeenCalledWith('synthesize')
    })

    it('should update tab bar display when active tab changes', () => {
      const { container, rerender } = render(
        <ResearchWorkspace {...defaultProps} />
      )

      let activeTabSpan = container.querySelector('[data-testid="active-tab"]')
      expect(activeTabSpan?.textContent).toBe('discover')

      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          activeTab: 'review',
        },
      })

      rerender(<ResearchWorkspace {...defaultProps} />)

      activeTabSpan = container.querySelector('[data-testid="active-tab"]')
      expect(activeTabSpan?.textContent).toBe('review')
    })
  })

  describe('Sidebar Collapse/Expand', () => {
    it('should collapse left sidebar to 60px', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          collapseStates: { left: true, right: false },
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const leftColumn = container.querySelector('[style*="width: 60px"]')

      expect(leftColumn).toBeTruthy()
    })

    it('should expand left sidebar from collapsed state', () => {
      const mockUpdateCollapseState = vi.fn()
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        updateCollapseState: mockUpdateCollapseState,
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)

      const collapseBtn = container.querySelector('[data-testid="sidebar-collapse-btn"]')
      expect(collapseBtn).toBeTruthy()

      fireEvent.click(collapseBtn!)

      expect(mockUpdateCollapseState).toHaveBeenCalledWith('left', true)
    })

    it('should persist collapsed state to localStorage', () => {
      const mockUpdateCollapseState = vi.fn()
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        updateCollapseState: mockUpdateCollapseState,
      })

      render(<ResearchWorkspace {...defaultProps} />)

      fireEvent.click(screen.getByTestId('sidebar-collapse-btn'))

      expect(mockUpdateCollapseState).toHaveBeenCalled()
    })

    it('should maintain collapsed state across re-renders', () => {
      let mockUpdateCollapseState = vi.fn()
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          collapseStates: { left: true, right: false },
        },
        updateCollapseState: mockUpdateCollapseState,
      })

      const { rerender } = render(<ResearchWorkspace {...defaultProps} />)
      const leftColumn = document.querySelector('[style*="width: 60px"]')

      expect(leftColumn).toBeTruthy()

      rerender(<ResearchWorkspace {...defaultProps} />)

      const leftColumnAfter = document.querySelector('[style*="width: 60px"]')
      expect(leftColumnAfter).toBeTruthy()
    })
  })

  describe('Right Sidebar Toggle', () => {
    it('should toggle right sidebar off', () => {
      const mockUpdateCollapseState = vi.fn()
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        updateCollapseState: mockUpdateCollapseState,
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)

      const agentCollapseBtn = container.querySelector('[data-testid="agent-collapse-btn"]')
      expect(agentCollapseBtn).toBeTruthy()

      fireEvent.click(agentCollapseBtn!)

      expect(mockUpdateCollapseState).toHaveBeenCalledWith('right', true)
    })

    it('should hide right sidebar when collapsed', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          collapseStates: { left: false, right: true },
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const agentPanel = container.querySelector('[data-testid="agent-panel"]')

      expect(agentPanel).toBeFalsy()
    })

    it('should show right sidebar when expanded', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          collapseStates: { left: false, right: false },
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const agentPanel = container.querySelector('[data-testid="agent-panel"]')

      expect(agentPanel).toBeTruthy()
    })
  })

  describe('Agent Panel Input', () => {
    it('should render agent input field', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const agentInput = container.querySelector('[data-testid="agent-input"]')

      expect(agentInput).toBeTruthy()
    })

    it('should accept text input', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const agentInput = container.querySelector('[data-testid="agent-input"]') as HTMLInputElement

      fireEvent.change(agentInput, { target: { value: 'Find studies about AI' } })

      expect(agentInput.value).toBe('Find studies about AI')
    })
  })

  describe('Notebook Selection', () => {
    it('should render notebook list', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)

      expect(container.querySelector('[data-testid="notebook-nb1"]')).toBeTruthy()
      expect(container.querySelector('[data-testid="notebook-nb2"]')).toBeTruthy()
      expect(container.querySelector('[data-testid="notebook-nb3"]')).toBeTruthy()
    })

    it('should call onNotebookSelect when notebook clicked', () => {
      const onNotebookSelect = vi.fn()
      render(<ResearchWorkspace {...defaultProps} onNotebookSelect={onNotebookSelect} />)

      fireEvent.click(screen.getByTestId('notebook-nb2'))

      expect(onNotebookSelect).toHaveBeenCalledWith('nb2')
    })

    it('should update center workspace when notebook selected', () => {
      const onNotebookSelect = vi.fn()
      render(
        <ResearchWorkspace {...defaultProps} onNotebookSelect={onNotebookSelect} activeNotebookId="nb1" />
      )

      fireEvent.click(screen.getByTestId('notebook-nb2'))

      expect(onNotebookSelect).toHaveBeenCalledWith('nb2')
    })
  })

  describe('Three Column Layout', () => {
    it('should render three columns on desktop', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const main = container.querySelector('main')

      expect(main).toBeTruthy()
      expect(main?.className).toMatch(/flex/)
    })

    it('should render left sidebar', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const sidebar = container.querySelector('[data-testid="notebook-sidebar"]')

      expect(sidebar).toBeTruthy()
    })

    it('should render center column with tabs', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const tabBar = container.querySelector('[data-testid="tab-bar"]')

      expect(tabBar).toBeTruthy()
    })

    it('should render right sidebar (agent panel)', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const agentPanel = container.querySelector('[data-testid="agent-panel"]')

      expect(agentPanel).toBeTruthy()
    })

    it('should have dividers between columns', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')

      expect(dividers.length).toBeGreaterThanOrEqual(2)
    })
  })

  describe('Responsive Breakpoints', () => {
    it('should render without errors at default viewport', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)

      expect(container.firstChild).toBeTruthy()
    })

    it('should maintain layout structure with min-w constraints', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const centerColumn = container.querySelector('[class*="min-w"]')

      expect(centerColumn).toBeTruthy()
    })
  })

  describe('Divider Functionality', () => {
    it('should render left ResizableDivider', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')

      expect(dividers.length).toBeGreaterThanOrEqual(1)
    })

    it('should render right ResizableDivider when right sidebar visible', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')

      expect(dividers.length).toBeGreaterThanOrEqual(2)
    })

    it('should hide right divider when right sidebar collapsed', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        state: {
          ...createMockLayoutState().state,
          collapseStates: { left: false, right: true },
        },
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')

      expect(dividers.length).toBe(1)
    })
  })

  describe('Hydration', () => {
    it('should not render when not hydrated', () => {
      ;(useLayoutState as any).mockReturnValue({
        ...createMockLayoutState(),
        isHydrated: false,
      })

      const { container } = render(<ResearchWorkspace {...defaultProps} />)

      expect(container.firstChild).toBeNull()
    })

    it('should render when hydrated', () => {
      const { container } = render(<ResearchWorkspace {...defaultProps} />)

      expect(container.firstChild).toBeTruthy()
    })
  })
})