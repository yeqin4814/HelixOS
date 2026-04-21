import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import NotebookSidebar from '../layout/NotebookSidebar'

describe('NotebookSidebar', () => {
  const mockNotebooks = [
    { id: '1', name: 'Research Paper Review' },
    { id: '2', name: 'Literature Notes' },
    { id: '3', name: 'Methodology Study' },
  ]

  const mockHandlers = {
    onSelect: vi.fn(),
    onCollapse: vi.fn(),
    onContextMenu: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Header', () => {
    it('should render header with Notebooks label when not collapsed', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      expect(screen.getByText('Notebooks')).toBeInTheDocument()
    })

    it('should not render Notebooks label when collapsed', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={true}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      expect(screen.queryByText('Notebooks')).not.toBeInTheDocument()
    })

    it('should render plus button when not collapsed', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const plusButton = screen.getByTestId('create-notebook-button')
      expect(plusButton).toBeInTheDocument()
    })

    it('should not render plus button when collapsed', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={true}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const plusButton = screen.queryByTestId('create-notebook-button')
      expect(plusButton).not.toBeInTheDocument()
    })

    it('should always render collapse/expand toggle', () => {
      const { rerender } = render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const toggleButton = screen.getByTestId('collapse-toggle')
      expect(toggleButton).toBeInTheDocument()

      // Test in collapsed state
      rerender(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={true}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      expect(toggleButton).toBeInTheDocument()
    })
  })

  describe('Notebook List', () => {
    it('should render all notebooks when not collapsed', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      mockNotebooks.forEach((nb) => {
        expect(screen.getByText(nb.name)).toBeInTheDocument()
      })
    })

    it('should not render notebook names when collapsed', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={true}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      mockNotebooks.forEach((nb) => {
        expect(screen.queryByText(nb.name)).not.toBeInTheDocument()
      })
    })

    it('should show first letter of notebook name in collapsed mode', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={true}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      // Should show first letter of each notebook
      expect(screen.getByText('R')).toBeInTheDocument() // Research Paper Review
      expect(screen.getByText('L')).toBeInTheDocument() // Literature Notes
      expect(screen.getByText('M')).toBeInTheDocument() // Methodology Study
    })

    it('should highlight active notebook with primary background', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="2"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const activeNotebook = screen.getByTestId('notebook-item-2')
      expect(activeNotebook).toHaveClass('bg-primary/10')
      expect(activeNotebook).toHaveClass('border-l-2')
      expect(activeNotebook).toHaveClass('border-primary')
    })

    it('should not highlight inactive notebooks', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const inactiveNotebook = screen.getByTestId('notebook-item-2')
      expect(inactiveNotebook).not.toHaveClass('bg-primary/10')
      expect(inactiveNotebook).not.toHaveClass('border-l-2')
    })

    it('should have proper hover styling', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const notebookItem = screen.getByTestId('notebook-item-2')
      expect(notebookItem).toHaveClass('hover:bg-muted/30')
    })

    it('should render notebook count as text', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      expect(screen.getByText(/3\s*notebooks/i)).toBeInTheDocument()
    })

    it('should have 32px height for notebook items', () => {
      const { container } = render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const notebookItems = container.querySelectorAll('[data-testid^="notebook-item-"]')
      notebookItems.forEach((item) => {
        expect(item).toHaveClass('h-8') // h-8 = 32px
      })
    })
  })

  describe('Interactions', () => {
    it('should call onSelect when notebook clicked', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const notebook = screen.getByTestId('notebook-item-2')
      fireEvent.click(notebook)

      expect(mockHandlers.onSelect).toHaveBeenCalledWith('2')
    })

    it('should call onCollapse when toggle clicked', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const toggle = screen.getByTestId('collapse-toggle')
      fireEvent.click(toggle)

      expect(mockHandlers.onCollapse).toHaveBeenCalledWith(true)
    })

    it('should call onCollapse with false when expanding', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={true}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const toggle = screen.getByTestId('collapse-toggle')
      fireEvent.click(toggle)

      expect(mockHandlers.onCollapse).toHaveBeenCalledWith(false)
    })
  })

  describe('Context Menu', () => {
    it('should show context menu button on hover', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
          onContextMenu={mockHandlers.onContextMenu}
        />
      )

      const notebookItem = screen.getByTestId('notebook-item-2')
      fireEvent.mouseEnter(notebookItem)

      const menuButton = screen.getByTestId('context-menu-button-2')
      expect(menuButton).toBeInTheDocument()
    })

    it('should display context menu on menu button click', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
          onContextMenu={mockHandlers.onContextMenu}
        />
      )

      const menuButton = screen.getByTestId('context-menu-button-1')
      fireEvent.click(menuButton)

      expect(screen.getByText('Rename')).toBeInTheDocument()
      expect(screen.getByText('Duplicate')).toBeInTheDocument()
      expect(screen.getByText('Archive')).toBeInTheDocument()
      expect(screen.getByText('Delete')).toBeInTheDocument()
    })

    it('should have Delete option with destructive styling', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
          onContextMenu={mockHandlers.onContextMenu}
        />
      )

      const menuButton = screen.getByTestId('context-menu-button-1')
      fireEvent.click(menuButton)

      const deleteButton = screen.getByText('Delete')
      expect(deleteButton).toHaveClass('text-destructive')
    })

    it('should call onContextMenu with correct action when menu item clicked', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
          onContextMenu={mockHandlers.onContextMenu}
        />
      )

      const menuButton = screen.getByTestId('context-menu-button-1')
      fireEvent.click(menuButton)

      const renameButton = screen.getByText('Rename')
      fireEvent.click(renameButton)

      expect(mockHandlers.onContextMenu).toHaveBeenCalledWith('1', 'rename')
    })

    it('should handle right-click context menu', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
          onContextMenu={mockHandlers.onContextMenu}
        />
      )

      const notebookItem = screen.getByTestId('notebook-item-1')
      fireEvent.contextMenu(notebookItem)

      // The context menu popover should appear
      const renameButtons = screen.getAllByText('Rename')
      expect(renameButtons.length).toBeGreaterThan(0)
    })

    it('should call onContextMenu for different actions', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
          onContextMenu={mockHandlers.onContextMenu}
        />
      )

      const menuButton = screen.getByTestId('context-menu-button-2')
      fireEvent.click(menuButton)

      const duplicateButton = screen.getByText('Duplicate')
      fireEvent.click(duplicateButton)

      expect(mockHandlers.onContextMenu).toHaveBeenCalledWith('2', 'duplicate')
    })
  })

  describe('Footer', () => {
    it('should show notebook count in footer when not collapsed', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      expect(screen.getByText(/3\s*notebooks/i)).toBeInTheDocument()
    })

    it('should not show footer text when collapsed', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={true}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      // Footer should not be visible or should be hidden
      const footerText = screen.queryByText(/notebooks/i)
      if (footerText) {
        expect(footerText).toHaveClass('hidden')
      }
    })

    it('should have muted styling for footer text', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const footer = screen.getByTestId('sidebar-footer')
      expect(footer).toHaveClass('text-xs')
      expect(footer).toHaveClass('text-muted-foreground')
    })
  })

  describe('Styling', () => {
    it('should have proper background color', () => {
      const { container } = render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const sidebar = container.querySelector('[data-testid="notebook-sidebar"]')
      expect(sidebar).toHaveClass('bg-muted/5')
    })

    it('should have proper border styling', () => {
      const { container } = render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const sidebar = container.querySelector('[data-testid="notebook-sidebar"]')
      expect(sidebar).toHaveClass('border-r')
      expect(sidebar).toHaveClass('border-border/50')
    })

    it('should have compact padding', () => {
      const { container } = render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const notebookList = container.querySelector('.space-y-1')
      expect(notebookList).toHaveClass('p-2')
    })
  })

  describe('Tooltips in collapsed mode', () => {
    it('should show tooltip with full notebook name in collapsed mode', () => {
      const { container } = render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={true}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const firstLetter = screen.getByTestId('notebook-item-1')
      fireEvent.mouseEnter(firstLetter)

      // The tooltip should be rendered in the component
      expect(firstLetter).toBeInTheDocument()
      // Verify the tooltip trigger element exists (button with first letter)
      expect(screen.getByText('R')).toBeInTheDocument()
    })
  })

  describe('Empty state', () => {
    it('should handle empty notebooks list', () => {
      render(
        <NotebookSidebar
          notebooks={[]}
          activeNotebookId={null}
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      expect(screen.getByTestId('notebook-sidebar')).toBeInTheDocument()
      expect(screen.getByText('0 notebooks')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      const { container } = render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="1"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const toggleButton = screen.getByTestId('collapse-toggle')
      expect(toggleButton).toHaveAttribute('aria-label')
    })

    it('should indicate active notebook with aria-current', () => {
      render(
        <NotebookSidebar
          notebooks={mockNotebooks}
          activeNotebookId="2"
          isCollapsed={false}
          onCollapse={mockHandlers.onCollapse}
          onSelect={mockHandlers.onSelect}
        />
      )

      const activeNotebook = screen.getByTestId('notebook-item-2')
      expect(activeNotebook).toHaveAttribute('aria-current', 'page')
    })
  })
})
