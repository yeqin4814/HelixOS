'use client'

import React, { Suspense, Component, type ReactNode, type ErrorInfo } from 'react'

/**
 * Wraps React.lazy with error handling.
 */
export function createLazyComponent<P extends Record<string, unknown>>(
  loader: () => Promise<{ default: React.ComponentType<P> }>,
  _fallback?: React.ReactNode
): React.LazyExoticComponent<React.ComponentType<P>> {
  return React.lazy(loader)
}

/**
 * Generic loading skeleton.
 */
export function ComponentSkeleton({
  height = '100px',
  width = '100%',
  className,
}: {
  height?: string
  width?: string
  className?: string
}) {
  return (
    <div
      className={className}
      style={{ height, width, background: '#e5e7eb', borderRadius: '4px' }}
      aria-busy="true"
    />
  )
}

/**
 * Error boundary for LazyBoundary.
 */
interface ErrorBoundaryProps {
  fallback?: ReactNode
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

class ErrorBoundaryInner extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('LazyBoundary error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? <div>Something went wrong.</div>
    }
    return this.props.children
  }
}

/**
 * Wraps children with Suspense + ErrorBoundary.
 */
export function LazyBoundary({
  children,
  fallback,
  errorFallback,
}: {
  children: ReactNode
  fallback?: ReactNode
  errorFallback?: ReactNode
}) {
  return (
    <ErrorBoundaryInner fallback={errorFallback}>
      <Suspense fallback={fallback ?? <ComponentSkeleton />}>
        {children}
      </Suspense>
    </ErrorBoundaryInner>
  )
}
