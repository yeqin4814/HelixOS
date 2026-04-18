import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('lucide-react', () => ({
  Gauge: (props: any) => <svg {...props} />,
  ShieldCheck: (props: any) => <svg {...props} />,
  MessageSquare: (props: any) => <svg {...props} />,
  FileSearch: (props: any) => <svg {...props} />,
  Filter: (props: any) => <svg {...props} />,
  Download: (props: any) => <svg {...props} />,
  TrendingUp: (props: any) => <svg {...props} />,
  AlertTriangle: (props: any) => <svg {...props} />,
  CheckCircle2: (props: any) => <svg {...props} />,
}))

vi.mock('@/lib/utils', () => ({
  cn: (...args: any[]) => args.filter(Boolean).join(' '),
}))

vi.mock('@/components/ui/button', () => ({
  Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
}))

import { EvaluationEngine } from '@/components/domain/operations/ai-observatory/evaluation-engine'

describe('EvaluationEngine UX', () => {
  // L4: No absolute bottom-6 positioning
  test('does not use absolute bottom positioning that causes overlap', () => {
    const { container } = render(<EvaluationEngine />)
    // No element should have both "absolute" and "bottom-6" in its class
    const allElements = container.querySelectorAll('*')
    allElements.forEach(el => {
      const cls = el.className
      if (typeof cls === 'string' && cls.includes('absolute') && cls.includes('bottom-')) {
        // Decorative elements repositioned should not use absolute bottom
        // The gauge icon decoration should not be absolute-bottom positioned
        expect(cls).not.toMatch(/absolute.*-bottom-4|absolute.*bottom-6/)
      }
    })
  })

  // A6: Interactive buttons have aria-labels
  test('action buttons have accessible labels', () => {
    render(<EvaluationEngine />)
    // Configure Judges and Export Audit buttons should be findable
    expect(screen.getByRole('button', { name: /configure judges/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /export audit/i })).toBeTruthy()
  })

  // A6: Approve/Flag buttons have aria-labels
  test('approve and flag buttons have accessible labels', () => {
    render(<EvaluationEngine />)
    const approveButtons = screen.getAllByRole('button', { name: /approve/i })
    const flagButtons = screen.getAllByRole('button', { name: /flag/i })
    expect(approveButtons.length).toBeGreaterThanOrEqual(1)
    expect(flagButtons.length).toBeGreaterThanOrEqual(1)
  })

  // A7: Score indicators have progressbar role
  test('score indicators have role="progressbar" with aria-valuenow', () => {
    render(<EvaluationEngine />)
    const progressbars = screen.getAllByRole('progressbar')
    expect(progressbars.length).toBe(4)
    progressbars.forEach(pb => {
      expect(pb.getAttribute('aria-valuenow')).toBeTruthy()
      expect(pb.getAttribute('aria-valuemin')).toBe('0')
      expect(pb.getAttribute('aria-valuemax')).toBe('100')
    })
  })

  // A6: Status dots in metric cards have accessible text
  test('metric status dots have accessible labels', () => {
    render(<EvaluationEngine />)
    // Each metric card's status dot should have aria-label
    expect(screen.getByLabelText(/Status: EXCELLENT/i)).toBeTruthy()
    expect(screen.getByLabelText(/Status: LOW/i)).toBeTruthy()
    expect(screen.getByLabelText(/Status: OPTIMAL/i)).toBeTruthy()
    expect(screen.getByLabelText(/Status: GOOD/i)).toBeTruthy()
  })

  // A6: Evaluation feed status dots have accessible text
  test('evaluation feed status dots have accessible labels', () => {
    const { container } = render(<EvaluationEngine />)
    // Status dots in the feed (Faithfulness, Hallucination, Critique) should have aria-labels
    const feedDots = container.querySelectorAll('[aria-label*="Faithfulness"], [aria-label*="Hallucination"], [aria-label*="Critique"]')
    expect(feedDots.length).toBeGreaterThanOrEqual(3)
  })
})
