// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import React, { Suspense } from 'react'
import { render, screen, act } from '@testing-library/react'
import {
  createLazyComponent,
  LazyBoundary,
  ComponentSkeleton,
} from '@/lib/lazy/lazy-component'

describe('createLazyComponent', () => {
  it('returns a lazy component', () => {
    const LazyComp = createLazyComponent(
      () => Promise.resolve({ default: () => <div>Hello</div> })
    )
    // React.lazy components have $$typeof and _payload/_init
    expect(LazyComp).toBeDefined()
    expect(LazyComp.$$typeof).toBeDefined()
  })
})

describe('ComponentSkeleton', () => {
  it('renders with default dimensions', () => {
    const { container } = render(<ComponentSkeleton />)
    const el = container.firstChild as HTMLElement
    expect(el).toBeTruthy()
    expect(el.style.height).toBe('100px')
    expect(el.style.width).toBe('100%')
  })

  it('accepts custom height/width/className', () => {
    const { container } = render(
      <ComponentSkeleton height="200px" width="50%" className="custom" />
    )
    const el = container.firstChild as HTMLElement
    expect(el.style.height).toBe('200px')
    expect(el.style.width).toBe('50%')
    expect(el.className).toContain('custom')
  })
})

describe('LazyBoundary', () => {
  it('renders children', () => {
    render(
      <LazyBoundary>
        <div>child content</div>
      </LazyBoundary>
    )
    expect(screen.getByText('child content')).toBeTruthy()
  })

  it('shows fallback while loading', async () => {
    let resolve: (val: any) => void
    const loader = () =>
      new Promise<{ default: React.ComponentType }>((r) => {
        resolve = r
      })
    const LazyComp = createLazyComponent(loader)

    render(
      <LazyBoundary fallback={<div>Loading...</div>}>
        <LazyComp />
      </LazyBoundary>
    )

    expect(screen.getByText('Loading...')).toBeTruthy()

    await act(async () => {
      resolve!({ default: () => <div>Loaded</div> })
    })

    expect(screen.getByText('Loaded')).toBeTruthy()
  })
})
