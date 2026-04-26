export interface StoreError {
  message: string
  operation: 'save' | 'delete' | 'version' | 'fetch' | 'upload' | 'orchestration'
  timestamp: number
  retryable: boolean
}

export function classifyStoreError(error: unknown, operation: StoreError['operation']): StoreError {
  const timestamp = Date.now()

  // Network errors (TypeError: Failed to fetch, etc.)
  if (error instanceof TypeError) {
    return { message: error.message, operation, timestamp, retryable: true }
  }

  // Errors with HTTP status codes
  if (error instanceof Error) {
    const status = (error as any).status as number | undefined
    if (status !== undefined) {
      const retryable = status >= 500
      return { message: error.message, operation, timestamp, retryable }
    }
    return { message: error.message, operation, timestamp, retryable: true }
  }

  return { message: 'An unknown error occurred', operation, timestamp, retryable: true }
}
