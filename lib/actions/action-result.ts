import { randomUUID } from "crypto"

export type ActionResult<T> =
  | { success: true; data: T }
  | {
      success: false
      error: string
      code?: string
      retryable?: boolean
      correlationId?: string
    }

export async function withActionHandler<T>(
  action: () => Promise<T> | T,
  options?: {
    errorMessage?: string
    logError?: boolean
    code?: string
    retryable?: boolean
    correlationId?: string
  }
): Promise<ActionResult<T>> {
  try {
    const data = await action()
    return { success: true, data }
  } catch (err) {
    const correlationId = options?.correlationId ?? randomUUID()
    const code = options?.code ?? 'ACTION_ERROR'
    const retryable = options?.retryable ?? false
    const logError = options?.logError ?? true
    if (logError) {
      const originalMessage = err instanceof Error ? err.message : String(err)
      console.error('[ActionError]', {
        code,
        correlationId,
        retryable,
        message: originalMessage,
        stack: err instanceof Error ? err.stack : undefined,
      })
    }

    const originalMessage =
      err instanceof Error ? err.message : String(err)

    const isDev = process.env.NODE_ENV === 'development'

    const error = isDev
      ? originalMessage
      : options?.errorMessage ?? originalMessage

    return {
      success: false,
      error,
      code,
      retryable,
      correlationId,
    }
  }
}
