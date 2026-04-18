import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import ErrorPage from '@/app/error'
import GlobalError from '@/app/global-error'
import NotFound from '@/app/not-found'

describe('error.tsx', () => {
  const defaultProps = {
    error: new Error('Test error message') as Error & { digest?: string },
    reset: vi.fn(),
  }

  it('renders error message', () => {
    render(<ErrorPage {...defaultProps} />)
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })

  it('has a Try Again button', () => {
    render(<ErrorPage {...defaultProps} />)
    expect(screen.getByRole('button', { name: 'Try Again' })).toBeInTheDocument()
  })

  it('calls reset when Try Again is clicked', () => {
    const reset = vi.fn()
    render(<ErrorPage error={defaultProps.error} reset={reset} />)
    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }))
    expect(reset).toHaveBeenCalledOnce()
  })

  it('has a Go Home link', () => {
    render(<ErrorPage {...defaultProps} />)
    const link = screen.getByRole('link', { name: 'Go Home' })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/')
  })
})

describe('not-found.tsx', () => {
  it('renders 404 message', () => {
    render(<NotFound />)
    expect(screen.getByText(/page not found/i)).toBeInTheDocument()
  })

  it('has a Go Home link', () => {
    render(<NotFound />)
    const link = screen.getByRole('link', { name: 'Go Home' })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/')
  })
})

describe('global-error.tsx', () => {
  it('renders error state', () => {
    const props = {
      error: new Error('Critical failure') as Error & { digest?: string },
      reset: vi.fn(),
    }
    render(<GlobalError {...props} />)
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })
})
