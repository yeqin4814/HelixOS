import { describe, it, expect } from 'vitest'
import {
  createFeedbackState,
  feedbackLoading,
  feedbackSuccess,
  feedbackError,
  isFeedbackActive,
  AUTO_DISMISS_MS,
  type FeedbackState,
} from '@/lib/feedback/inline-feedback'

describe('inline-feedback', () => {
  it('createFeedbackState returns idle', () => {
    const state = createFeedbackState()
    expect(state.status).toBe('idle')
    expect(state.message).toBeUndefined()
  })

  it('feedbackLoading sets status and message', () => {
    const state = feedbackLoading('Saving...')
    expect(state.status).toBe('loading')
    expect(state.message).toBe('Saving...')
  })

  it('feedbackLoading works without message', () => {
    const state = feedbackLoading()
    expect(state.status).toBe('loading')
    expect(state.message).toBeUndefined()
  })

  it('feedbackSuccess sets status and message', () => {
    const state = feedbackSuccess('Done!')
    expect(state.status).toBe('success')
    expect(state.message).toBe('Done!')
  })

  it('feedbackError sets status and message', () => {
    const state = feedbackError('Something went wrong')
    expect(state.status).toBe('error')
    expect(state.message).toBe('Something went wrong')
  })

  it('isFeedbackActive returns false for idle', () => {
    expect(isFeedbackActive(createFeedbackState())).toBe(false)
  })

  it('isFeedbackActive returns true for loading/success/error', () => {
    expect(isFeedbackActive(feedbackLoading())).toBe(true)
    expect(isFeedbackActive(feedbackSuccess())).toBe(true)
    expect(isFeedbackActive(feedbackError('err'))).toBe(true)
  })

  it('AUTO_DISMISS_MS is 3000', () => {
    expect(AUTO_DISMISS_MS).toBe(3000)
  })
})
