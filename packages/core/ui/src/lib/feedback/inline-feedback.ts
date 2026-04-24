export type FeedbackState = {
  status: 'idle' | 'loading' | 'success' | 'error'
  message?: string
  timestamp?: number
}

export const AUTO_DISMISS_MS = 3000

export function createFeedbackState(): FeedbackState {
  return { status: 'idle' }
}

export function feedbackLoading(message?: string): FeedbackState {
  return { status: 'loading', message, timestamp: Date.now() }
}

export function feedbackSuccess(message?: string): FeedbackState {
  return { status: 'success', message, timestamp: Date.now() }
}

export function feedbackError(message: string): FeedbackState {
  return { status: 'error', message, timestamp: Date.now() }
}

export function isFeedbackActive(state: FeedbackState): boolean {
  return state.status !== 'idle'
}
