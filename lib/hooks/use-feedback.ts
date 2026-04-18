'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  type FeedbackState,
  createFeedbackState,
  feedbackLoading,
  feedbackSuccess,
  feedbackError,
  AUTO_DISMISS_MS,
} from '@/lib/feedback/inline-feedback'

export function useFeedback() {
  const [feedback, setFeedback] = useState<FeedbackState>(createFeedbackState)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const reset = useCallback(() => {
    clearTimer()
    setFeedback(createFeedbackState())
  }, [clearTimer])

  const setLoading = useCallback(
    (message?: string) => {
      clearTimer()
      setFeedback(feedbackLoading(message))
    },
    [clearTimer]
  )

  const setSuccess = useCallback(
    (message?: string, autoDismiss = true) => {
      clearTimer()
      setFeedback(feedbackSuccess(message))
      if (autoDismiss) {
        timerRef.current = setTimeout(reset, AUTO_DISMISS_MS)
      }
    },
    [clearTimer, reset]
  )

  const setError = useCallback(
    (message: string) => {
      clearTimer()
      setFeedback(feedbackError(message))
    },
    [clearTimer]
  )

  useEffect(() => clearTimer, [clearTimer])

  return { feedback, setLoading, setSuccess, setError, reset }
}
