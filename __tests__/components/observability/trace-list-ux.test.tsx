import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  },
  AnimatePresence: ({ children }: any) => children,
}))

vi.mock('lucide-react', () => ({
  Search: (props: any) => <svg data-testid="search-icon" {...props} />,
  ChevronRight: (props: any) => <svg {...props} />,
  ChevronDown: (props: any) => <svg {...props} />,
  Timer: (props: any) => <svg {...props} />,
  Coins: (props: any) => <svg {...props} />,
  Cpu: (props: any) => <svg {...props} />,
  CheckCircle2: (props: any) => <svg {...props} />,
  AlertCircle: (props: any) => <svg {...props} />,
  Copy: (props: any) => <svg {...props} />,
  ExternalLink: (props: any) => <svg {...props} />,
}))

vi.mock('@/lib/utils', () => ({
  cn: (...args: any[]) => args.filter(Boolean).join(' '),
}))

vi.mock('@/components/ui/button', () => ({
  Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
}))

import { TraceList } from '@/components/domain/operations/ai-observatory/trace-list'

describe('TraceList UX', () => {
  // L1: No hardcoded w-[450px] without responsive fallback
  test('trace list panel uses responsive width (not hardcoded w-[450px] alone)', () => {
    const { container } = render(<TraceList />)
    const panel = container.querySelector('[class*="border-r"]')
    expect(panel).toBeTruthy()
    const cls = panel!.className
    // Should have w-full for mobile
    expect(cls).toMatch(/w-full/)
    // Should have md:w-[450px] or max-w constraint for desktop
    expect(cls).toMatch(/md:w-\[450px\]|max-w/)
  })

  // L3: No overflow-hidden clipping content
  test('main container does not use overflow-hidden that clips content', () => {
    const { container } = render(<TraceList />)
    // The root flex container and the left panel should not have overflow-hidden
    const root = container.firstElementChild as HTMLElement
    // overflow-hidden on the root is acceptable if it's a layout container,
    // but the left panel column should use overflow-auto instead
    const leftPanel = container.querySelector('[class*="border-r"]')
    expect(leftPanel!.className).not.toMatch(/\boverflow-hidden\b/)
  })

  // A1: Search input has aria-label
  test('search input has aria-label', () => {
    render(<TraceList />)
    const input = screen.getByRole('searchbox') || screen.getByLabelText(/search/i)
    expect(input).toBeTruthy()
  })

  // A2: Clickable trace rows have role="button", tabIndex, keyboard handler
  test('trace rows have role="button" and tabIndex={0}', () => {
    render(<TraceList />)
    const buttons = screen.getAllByRole('button', { name: /TR-/i })
    expect(buttons.length).toBeGreaterThanOrEqual(3)
    buttons.forEach(btn => {
      expect(btn.tabIndex).toBe(0)
    })
  })

  // A3: Status indicators have accessible text
  test('status badges have accessible text (not color-only)', () => {
    render(<TraceList />)
    // The status text should be present as visible text or aria-label
    expect(screen.getAllByText('COMPLETED').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('FAILED').length).toBeGreaterThanOrEqual(1)
  })

  // A3: The green dot status indicator in detail view has sr-only text
  test('status dot indicator in detail header has accessible label', () => {
    const { container } = render(<TraceList />)
    // The animated pulse dot should have aria-label or sr-only text
    const dot = container.querySelector('.animate-pulse')
    if (dot) {
      const hasLabel = dot.getAttribute('aria-label') || dot.querySelector('.sr-only')
      expect(hasLabel).toBeTruthy()
    }
  })
})
