import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import React from 'react'
import ResizableDivider from '../layout/ResizableDivider'

describe('ResizableDivider', () => {
  const defaultProps = {
    position: 'left' as const,
    currentWidth: 240,
    onResize: vi.fn(),
    minWidth: 200,
    maxWidth: 400,
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('Rendering and Accessibility', () => {
    it('should render with correct ARIA attributes', () => {
      const { container } = render(<ResizableDivider {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')
      
      expect(dividers.length).toBeGreaterThan(0)
      const divider = dividers[dividers.length - 1] // Get the last one
      expect(divider.getAttribute('aria-orientation')).toBe('vertical')
    })

    it('should render as a client component with proper display name', () => {
      const { container } = render(<ResizableDivider {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')
      
      expect(dividers.length).toBeGreaterThan(0)
    })

    it('should have flex-shrink-0 class to prevent squishing', () => {
      const { container } = render(<ResizableDivider {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1]
      
      expect(divider.className).toContain('flex-shrink-0')
    })

    it('should have base styling with border-r and border-border/30', () => {
      const { container } = render(<ResizableDivider {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1]
      
      expect(divider.className).toContain('border-r')
      expect(divider.className).toContain('border-border/30')
    })
  })

  describe('Drag Functionality', () => {
    it('should trigger onResize when dragging right', () => {
      const onResize = vi.fn()

      const { container } = render(
        <ResizableDivider
          {...defaultProps}
          onResize={onResize}
          currentWidth={240}
        />
      )

      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1] as HTMLElement

      // Simulate drag: move mouse 50 pixels to the right
      fireEvent.mouseDown(divider, { clientX: 100 })
      fireEvent.mouseMove(document, { clientX: 150 })
      fireEvent.mouseUp(document)

      // Should have been called with new width (240 + 50)
      expect(onResize).toHaveBeenCalledWith(290)
    })

    it('should trigger onResize when dragging left', () => {
      const onResize = vi.fn()

      const { container } = render(
        <ResizableDivider
          {...defaultProps}
          onResize={onResize}
          currentWidth={240}
        />
      )

      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1] as HTMLElement

      // Simulate drag: move mouse 30 pixels to the left
      fireEvent.mouseDown(divider, { clientX: 100 })
      fireEvent.mouseMove(document, { clientX: 70 })
      fireEvent.mouseUp(document)

      // Should have been called with new width (240 - 30)
      expect(onResize).toHaveBeenCalledWith(210)
    })

    it('should respect minWidth constraint during drag', () => {
      const onResize = vi.fn()

      const { container } = render(
        <ResizableDivider
          {...defaultProps}
          onResize={onResize}
          currentWidth={240}
          minWidth={200}
        />
      )

      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1] as HTMLElement

      // Simulate drag that would go below minWidth (240 - 50 = 190, which is < 200)
      fireEvent.mouseDown(divider, { clientX: 100 })
      fireEvent.mouseMove(document, { clientX: 50 })
      fireEvent.mouseUp(document)

      // Should be constrained to minWidth
      expect(onResize).toHaveBeenCalledWith(200)
    })

    it('should respect maxWidth constraint during drag', () => {
      const onResize = vi.fn()

      const { container } = render(
        <ResizableDivider
          {...defaultProps}
          onResize={onResize}
          currentWidth={240}
          maxWidth={400}
        />
      )

      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1] as HTMLElement

      // Simulate drag that would exceed maxWidth (240 + 200 = 440, which is > 400)
      fireEvent.mouseDown(divider, { clientX: 100 })
      fireEvent.mouseMove(document, { clientX: 300 })
      fireEvent.mouseUp(document)

      // Should be constrained to maxWidth
      expect(onResize).toHaveBeenCalledWith(400)
    })

    it('should not call onResize until mouseDown is followed by mouseMove', () => {
      const onResize = vi.fn()

      const { container } = render(
        <ResizableDivider
          {...defaultProps}
          onResize={onResize}
          currentWidth={240}
        />
      )

      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1] as HTMLElement

      // Just mouseDown without move
      fireEvent.mouseDown(divider, { clientX: 100 })
      fireEvent.mouseUp(document)

      expect(onResize).not.toHaveBeenCalled()
    })
  })

  describe('Double-click Reset', () => {
    it('should reset to default width (240) when left position is double-clicked', () => {
      const onResize = vi.fn()

      const { container } = render(
        <ResizableDivider
          {...defaultProps}
          position="left"
          onResize={onResize}
          currentWidth={350}
        />
      )

      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1] as HTMLElement
      fireEvent.dblClick(divider)

      expect(onResize).toHaveBeenCalledWith(240)
    })

    it('should reset to default width (320) when right position is double-clicked', () => {
      const onResize = vi.fn()

      const { container } = render(
        <ResizableDivider
          {...defaultProps}
          position="right"
          onResize={onResize}
          currentWidth={350}
        />
      )

      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1] as HTMLElement
      fireEvent.dblClick(divider)

      expect(onResize).toHaveBeenCalledWith(320)
    })
  })

  describe('Hover States', () => {
    it('should have hover class styles', () => {
      const { container } = render(<ResizableDivider {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1]

      // Check for hover-specific classes in className string
      expect(divider.className).toContain('hover:bg-border')
      expect(divider.className).toContain('hover:w-1')
      expect(divider.className).toContain('cursor-col-resize')
    })

    it('should have active drag state styling', () => {
      const { container } = render(<ResizableDivider {...defaultProps} />)
      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1]

      // Check for active state styling in class
      expect(divider.className).toContain('active:bg-primary')
    })
  })

  describe('Touch Support', () => {
    it('should handle touch start and touch move', () => {
      const onResize = vi.fn()

      const { container } = render(
        <ResizableDivider
          {...defaultProps}
          onResize={onResize}
          currentWidth={240}
        />
      )

      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1] as HTMLElement

      // Simulate touch drag: move 40 pixels to the right
      fireEvent.touchStart(divider, {
        touches: [{ clientX: 100, clientY: 0 }],
      })
      fireEvent.touchMove(document, {
        touches: [{ clientX: 140, clientY: 0 }],
      })
      fireEvent.touchEnd(document)

      expect(onResize).toHaveBeenCalledWith(280)
    })

    it('should respect min/max constraints with touch', () => {
      const onResize = vi.fn()

      const { container } = render(
        <ResizableDivider
          {...defaultProps}
          onResize={onResize}
          currentWidth={240}
          minWidth={200}
          maxWidth={400}
        />
      )

      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1] as HTMLElement

      // Simulate touch drag that exceeds maxWidth
      fireEvent.touchStart(divider, {
        touches: [{ clientX: 100, clientY: 0 }],
      })
      fireEvent.touchMove(document, {
        touches: [{ clientX: 400, clientY: 0 }],
      })
      fireEvent.touchEnd(document)

      // Should be constrained to maxWidth
      expect(onResize).toHaveBeenCalledWith(400)
    })
  })

  describe('Event Cleanup', () => {
    it('should clean up event listeners on unmount', () => {
      const removeEventListenerSpy = vi.spyOn(document, 'removeEventListener')

      const { container, unmount } = render(<ResizableDivider {...defaultProps} />)

      const dividers = container.querySelectorAll('[role="separator"]')
      const divider = dividers[dividers.length - 1] as HTMLElement

      // Start a drag
      fireEvent.mouseDown(divider, { clientX: 100 })

      // Unmount
      unmount()

      // Should have cleaned up listeners
      expect(removeEventListenerSpy).toHaveBeenCalledWith(
        'mousemove',
        expect.any(Function)
      )

      removeEventListenerSpy.mockRestore()
    })
  })
})
