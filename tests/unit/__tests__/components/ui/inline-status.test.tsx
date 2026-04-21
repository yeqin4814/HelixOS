// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { InlineStatus } from '@/components/ui/inline-status'
import {
  createFeedbackState,
  feedbackLoading,
  feedbackSuccess,
  feedbackError,
} from '@/lib/feedback/inline-feedback'

describe('InlineStatus', () => {
  it('renders nothing when idle', () => {
    const { container } = render(
      <InlineStatus feedback={createFeedbackState()} />
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders loading indicator with message', () => {
    render(<InlineStatus feedback={feedbackLoading('Saving...')} />)
    expect(screen.getByText('Saving...')).toBeDefined()
    expect(screen.getByRole('status')).toBeDefined()
  })

  it('renders success indicator with message', () => {
    render(<InlineStatus feedback={feedbackSuccess('Saved!')} />)
    expect(screen.getByText('Saved!')).toBeDefined()
    expect(screen.getByRole('status')).toBeDefined()
  })

  it('renders error indicator with message', () => {
    render(<InlineStatus feedback={feedbackError('Failed')} />)
    expect(screen.getByText('Failed')).toBeDefined()
    expect(screen.getByRole('alert')).toBeDefined()
  })

  it('calls onDismiss when dismiss button clicked (error state)', () => {
    const onDismiss = vi.fn()
    render(
      <InlineStatus feedback={feedbackError('Failed')} onDismiss={onDismiss} />
    )
    const button = screen.getByRole('button', { name: /dismiss/i })
    fireEvent.click(button)
    expect(onDismiss).toHaveBeenCalledOnce()
  })
})
