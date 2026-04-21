import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import React from 'react'
import TabBar from '../layout/TabBar'

describe('TabBar', () => {
  const defaultProps = {
    activeTab: 'discover' as const,
    onTabChange: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render all three tabs', () => {
      render(<TabBar {...defaultProps} />)

      expect(screen.getByRole('button', { name: /Discover/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Review/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Synthesize/i })).toBeInTheDocument()
    })

    it('should render the tab bar container with correct styling', () => {
      const { container } = render(<TabBar {...defaultProps} />)
      const tabBar = container.querySelector('[data-testid="tab-bar"]')

      expect(tabBar).toBeInTheDocument()
      expect(tabBar?.className).toContain('flex')
      expect(tabBar?.className).toContain('h-12')
      expect(tabBar?.className).toContain('px-6')
      expect(tabBar?.className).toContain('bg-background/60')
      expect(tabBar?.className).toContain('backdrop-blur-sm')
      expect(tabBar?.className).toContain('border-b')
      expect(tabBar?.className).toContain('border-border/50')
    })

    it('should have semantic button elements for accessibility', () => {
      render(<TabBar {...defaultProps} />)

      const buttons = screen.getAllByRole('button')
      expect(buttons).toHaveLength(3)
      buttons.forEach((button) => {
        expect(button.tagName).toBe('BUTTON')
      })
    })
  })

  describe('Active Tab Styling', () => {
    it('should show discover as active with correct text color', () => {
      render(<TabBar {...defaultProps} activeTab="discover" />)

      const discoverTab = screen.getByRole('button', { name: /Discover/i })
      expect(discoverTab.className).toContain('text-foreground')
    })

    it('should show review as active with correct text color', () => {
      render(<TabBar {...defaultProps} activeTab="review" />)

      const reviewTab = screen.getByRole('button', { name: /Review/i })
      expect(reviewTab.className).toContain('text-foreground')
    })

    it('should show synthesize as active with correct text color', () => {
      render(<TabBar {...defaultProps} activeTab="synthesize" />)

      const synthesizeTab = screen.getByRole('button', { name: /Synthesize/i })
      expect(synthesizeTab.className).toContain('text-foreground')
    })

    it('should have active tab underline indicator', () => {
      const { container } = render(<TabBar {...defaultProps} activeTab="discover" />)

      // Check for underline indicator - should be a sibling div with bg-primary
      const underlineIndicator = container.querySelector('[data-testid="tab-underline-discover"]')
      expect(underlineIndicator).toBeInTheDocument()
      expect(underlineIndicator?.className).toContain('bg-primary')
      expect(underlineIndicator?.className).toContain('opacity-100')
    })

    it('should apply text-sm and font-semibold to all tabs', () => {
      render(<TabBar {...defaultProps} />)

      const buttons = screen.getAllByRole('button')
      buttons.forEach((button) => {
        expect(button.className).toContain('text-sm')
        expect(button.className).toContain('font-semibold')
      })
    })
  })

  describe('Inactive Tab Styling', () => {
    it('should show inactive tabs with muted text color', () => {
      render(<TabBar {...defaultProps} activeTab="discover" />)

      const reviewTab = screen.getByRole('button', { name: /Review/i })
      const synthesizeTab = screen.getByRole('button', { name: /Synthesize/i })

      expect(reviewTab.className).toContain('text-muted-foreground')
      expect(synthesizeTab.className).toContain('text-muted-foreground')
    })

    it('should not show underline on inactive tabs', () => {
      const { container } = render(<TabBar {...defaultProps} activeTab="discover" />)

      const reviewUnderline = container.querySelector('[data-testid="tab-underline-review"]')
      const synthesizeUnderline = container.querySelector('[data-testid="tab-underline-synthesize"]')

      expect(reviewUnderline?.className).not.toContain('opacity-100')
      expect(synthesizeUnderline?.className).not.toContain('opacity-100')
    })

    it('should apply hover effect on inactive tabs', () => {
      render(<TabBar {...defaultProps} activeTab="discover" />)

      const reviewTab = screen.getByRole('button', { name: /Review/i })
      expect(reviewTab.className).toContain('hover:text-foreground')
    })
  })

  describe('Interactions', () => {
    it('should call onTabChange with "review" when review tab is clicked', () => {
      const onTabChange = vi.fn()
      render(<TabBar {...defaultProps} onTabChange={onTabChange} activeTab="discover" />)

      const reviewTab = screen.getByRole('button', { name: /Review/i })
      fireEvent.click(reviewTab)

      expect(onTabChange).toHaveBeenCalledWith('review')
      expect(onTabChange).toHaveBeenCalledTimes(1)
    })

    it('should call onTabChange with "synthesize" when synthesize tab is clicked', () => {
      const onTabChange = vi.fn()
      render(<TabBar {...defaultProps} onTabChange={onTabChange} activeTab="discover" />)

      const synthesizeTab = screen.getByRole('button', { name: /Synthesize/i })
      fireEvent.click(synthesizeTab)

      expect(onTabChange).toHaveBeenCalledWith('synthesize')
      expect(onTabChange).toHaveBeenCalledTimes(1)
    })

    it('should call onTabChange with "discover" when discover tab is clicked', () => {
      const onTabChange = vi.fn()
      render(<TabBar {...defaultProps} onTabChange={onTabChange} activeTab="review" />)

      const discoverTab = screen.getByRole('button', { name: /Discover/i })
      fireEvent.click(discoverTab)

      expect(onTabChange).toHaveBeenCalledWith('discover')
      expect(onTabChange).toHaveBeenCalledTimes(1)
    })

    it('should support clicking the active tab', () => {
      const onTabChange = vi.fn()
      render(<TabBar {...defaultProps} onTabChange={onTabChange} activeTab="discover" />)

      const discoverTab = screen.getByRole('button', { name: /Discover/i })
      fireEvent.click(discoverTab)

      // Should still call the callback even if already active
      expect(onTabChange).toHaveBeenCalledWith('discover')
    })

    it('should have pointer cursor on tabs', () => {
      render(<TabBar {...defaultProps} />)

      const buttons = screen.getAllByRole('button')
      buttons.forEach((button) => {
        expect(button.className).toContain('cursor-pointer')
      })
    })
  })

  describe('Transitions', () => {
    it('should have smooth color transitions', () => {
      render(<TabBar {...defaultProps} />)

      const buttons = screen.getAllByRole('button')
      buttons.forEach((button) => {
        expect(button.className).toContain('transition-colors')
      })
    })
  })

  describe('Accessibility', () => {
    it('should have aria-selected on active tab', () => {
      render(<TabBar {...defaultProps} activeTab="discover" />)

      const discoverTab = screen.getByRole('button', { name: /Discover/i })
      expect(discoverTab).toHaveAttribute('aria-selected', 'true')
    })

    it('should not have aria-selected on inactive tabs', () => {
      render(<TabBar {...defaultProps} activeTab="discover" />)

      const reviewTab = screen.getByRole('button', { name: /Review/i })
      const synthesizeTab = screen.getByRole('button', { name: /Synthesize/i })

      expect(reviewTab).toHaveAttribute('aria-selected', 'false')
      expect(synthesizeTab).toHaveAttribute('aria-selected', 'false')
    })

    it('should have proper focus states', () => {
      render(<TabBar {...defaultProps} />)

      const buttons = screen.getAllByRole('button')
      buttons.forEach((button) => {
        expect(button.className).toContain('focus:outline-none')
        expect(button.className).toContain('focus:ring-2')
      })
    })
  })

  describe('Active Tab Updates', () => {
    it('should update active tab styling when activeTab prop changes', () => {
      const { rerender } = render(<TabBar {...defaultProps} activeTab="discover" />)

      const discoverTab = screen.getByRole('button', { name: /Discover/i })
      const reviewTab = screen.getByRole('button', { name: /Review/i })

      expect(discoverTab.className).toContain('text-foreground')
      expect(reviewTab.className).toContain('text-muted-foreground')

      // Change active tab to review
      rerender(<TabBar {...defaultProps} activeTab="review" />)

      expect(discoverTab.className).toContain('text-muted-foreground')
      expect(reviewTab.className).toContain('text-foreground')
    })

    it('should update underline position when activeTab changes', () => {
      const { container, rerender } = render(
        <TabBar {...defaultProps} activeTab="discover" />
      )

      let discoverUnderline = container.querySelector('[data-testid="tab-underline-discover"]')
      expect(discoverUnderline?.className).toContain('opacity-100')

      rerender(<TabBar {...defaultProps} activeTab="review" />)

      discoverUnderline = container.querySelector('[data-testid="tab-underline-discover"]')
      const reviewUnderline = container.querySelector('[data-testid="tab-underline-review"]')

      expect(discoverUnderline?.className).not.toContain('opacity-100')
      expect(reviewUnderline?.className).toContain('opacity-100')
    })
  })
})
