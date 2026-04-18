export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string }

export async function withActionHandler<T>(
  action: () => Promise<T> | T,
  options?: {
    errorMessage?: string
    logError?: boolean
  }
): Promise<ActionResult<T>> {
  try {
    const data = await action()
    return { success: true, data }
  } catch (err) {
    const logError = options?.logError ?? true
    if (logError) {
      console.error('[ActionError]', err)
    }

    const originalMessage =
      err instanceof Error ? err.message : String(err)

    const isDev = process.env.NODE_ENV === 'development'

    const error = isDev
      ? originalMessage
      : options?.errorMessage ?? originalMessage

    return { success: false, error }
  }
}
