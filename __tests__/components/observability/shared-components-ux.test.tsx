import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import React from 'react'
import fs from 'fs'

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  },
  AnimatePresence: ({ children }: any) => children,
}))

vi.mock('lucide-react', () =>
  new Proxy({}, {
    get: (_target, name) => {
      if (name === '__esModule') return true
      return (props: any) => <svg data-testid={`icon-${String(name)}`} {...props} />
    },
  })
)

vi.mock('@/lib/utils', () => ({
  cn: (...args: any[]) => args.filter(Boolean).join(' '),
}))

describe('PageHeader type safety (Y1)', () => {
  test('icon prop is typed as React.ComponentType, not any', () => {
    const source = fs.readFileSync('components/ui/page-header.tsx', 'utf-8')
    expect(source).not.toMatch(/icon\?\s*:\s*any/)
    expect(source).toMatch(/icon\?\s*:\s*React\.ComponentType/)
  })

  test('renders heading with h1 tag (A10)', async () => {
    const { PageHeader } = await import('@/components/ui/page-header')
    render(<PageHeader title="Test Title" />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toBeTruthy()
    expect(heading.textContent).toContain('Test Title')
  })
})

describe('KPICard (Y5, A11)', () => {
  test('kpi-card has no any types', () => {
    const source = fs.readFileSync('components/domain/kpi-card.tsx', 'utf-8')
    expect(source).not.toMatch(/:\s*any/)
  })

  test('card has article role or aria semantics (A11)', async () => {
    const { KPICard } = await import('@/components/domain/kpi-card')
    const { container } = render(
      <KPICard title="Test" value="100" icon={<svg />} />
    )
    const article = container.querySelector('article, [role="article"], [role="region"]')
    expect(article).toBeTruthy()
  })
})

describe('Nexus Benchmark type safety (Y2)', () => {
  test('nexus-benchmark page has no any types except catch blocks', () => {
    const source = fs.readFileSync('app/observability/nexus-benchmark/page.tsx', 'utf-8')
    // Remove catch blocks for this check (error: any is acceptable in catch)
    const withoutCatch = source.replace(/catch\s*\([^)]*\)/g, '')
    expect(withoutCatch).not.toMatch(/:\s*any/)
  })
})

describe('Accessibility - color-only indicators', () => {
  // A12: metric-stream
  test('metric-stream status badges have text labels not just color', () => {
    const source = fs.readFileSync('components/domain/operations/observability/metric-stream.tsx', 'utf-8')
    // Status badges should have visible text or aria-label
    expect(source).toMatch(/aria-label|>{.*status.*}/i)
  })

  // A12: cleansing-queue
  test('cleansing-queue task status badges include text labels', () => {
    const source = fs.readFileSync('components/domain/operations/observability/cleansing-queue.tsx', 'utf-8')
    // Badges should have text like "Done", "Running", "Failed"
    expect(source).toMatch(/Done|Running|Failed/)
  })

  // A12: health-scorecard
  test('health-scorecard trend indicators have aria-labels', () => {
    const source = fs.readFileSync('components/domain/operations/observability/health-scorecard.tsx', 'utf-8')
    expect(source).toMatch(/aria-label/)
  })

  // A13: cost-accounting
  test('cost-accounting progress bars have aria attributes', () => {
    const source = fs.readFileSync('components/domain/operations/ai-observatory/cost-accounting.tsx', 'utf-8')
    expect(source).toMatch(/role="progressbar"|aria-label|aria-value/)
  })

  // A13: system-guardrails
  test('system-guardrails status indicator has aria-label', () => {
    const source = fs.readFileSync('components/domain/operations/ai-observatory/system-guardrails.tsx', 'utf-8')
    expect(source).toMatch(/aria-label/)
  })

  // A13: prompt-optimizer
  test('prompt-optimizer progress bars have aria attributes', () => {
    const source = fs.readFileSync('components/domain/operations/ai-observatory/prompt-optimizer.tsx', 'utf-8')
    expect(source).toMatch(/role="progressbar"|aria-label|aria-value/)
  })
})
