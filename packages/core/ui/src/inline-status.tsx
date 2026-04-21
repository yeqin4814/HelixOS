'use client'

import { useEffect, useRef } from 'react'
import { type FeedbackState, AUTO_DISMISS_MS } from '@/lib/feedback/inline-feedback'

interface InlineStatusProps {
  feedback: FeedbackState
  className?: string
  autoDismiss?: boolean
  onDismiss?: () => void
}

export function InlineStatus({
  feedback,
  className = '',
  autoDismiss = false,
  onDismiss,
}: InlineStatusProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (autoDismiss && feedback.status === 'success' && onDismiss) {
      timerRef.current = setTimeout(onDismiss, AUTO_DISMISS_MS)
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current)
      }
    }
  }, [autoDismiss, feedback.status, onDismiss])

  if (feedback.status === 'idle') return null

  if (feedback.status === 'loading') {
    return (
      <span role="status" className={`inline-flex items-center gap-1.5 text-sm text-muted-foreground ${className}`}>
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        {feedback.message && <span>{feedback.message}</span>}
      </span>
    )
  }

  if (feedback.status === 'success') {
    return (
      <span role="status" className={`inline-flex items-center gap-1.5 text-sm text-green-600 ${className}`}>
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
        {feedback.message && <span>{feedback.message}</span>}
      </span>
    )
  }

  // error
  return (
    <span role="alert" className={`inline-flex items-center gap-1.5 text-sm text-destructive ${className}`}>
      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      {feedback.message && <span>{feedback.message}</span>}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="ml-1 text-muted-foreground hover:text-foreground"
        >
          ✕
        </button>
      )}
    </span>
  )
}
