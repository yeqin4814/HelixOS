/**
 * Eagerly triggers a dynamic import on idle.
 */
export function prefetchComponent(loader: () => Promise<any>): void {
  const trigger = () => {
    loader().catch(() => {
      // Swallow prefetch errors silently
    })
  }

  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(trigger)
  } else {
    setTimeout(trigger, 0)
  }
}

/**
 * PrefetchTrigger — React component that prefetches on hover, visible, or immediately.
 */
export type PrefetchTriggerMode = 'hover' | 'visible' | 'immediate'

export interface PrefetchTriggerProps {
  loader: () => Promise<any>
  trigger: PrefetchTriggerMode
  children: React.ReactNode
}

import React, { useEffect, useRef, useCallback } from 'react'

export function PrefetchTrigger({ loader, trigger, children }: PrefetchTriggerProps) {
  const prefetched = useRef(false)

  const doPrefetch = useCallback(() => {
    if (!prefetched.current) {
      prefetched.current = true
      prefetchComponent(loader)
    }
  }, [loader])

  useEffect(() => {
    if (trigger === 'immediate') {
      doPrefetch()
    }
  }, [trigger, doPrefetch])

  if (trigger === 'hover') {
    return <div onMouseEnter={doPrefetch}>{children}</div>
  }

  return <>{children}</>
}
