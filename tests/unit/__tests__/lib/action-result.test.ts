import { describe, it, expect, vi } from 'vitest'
import { withActionHandler, type ActionResult } from '@/lib/actions/action-result'

describe('withActionHandler', () => {
  it('returns success result when action succeeds', async () => {
    const result = await withActionHandler(() => Promise.resolve('hello'))

    expect(result).toEqual({ success: true, data: 'hello' })
  })

  it('returns failure result when action throws', async () => {
    const result = await withActionHandler(() => {
      throw new Error('fail')
    })

    expect(result).toEqual(expect.objectContaining({ success: false, error: 'fail' }))
  })

  it('adds default error envelope fields for failures', async () => {
    const result = await withActionHandler(() => {
      throw new Error('fail')
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.code).toBe('ACTION_ERROR')
      expect(result.retryable).toBe(false)
      expect(result.correlationId).toBeDefined()
      expect(typeof result.correlationId).toBe('string')
    }
  })

  it('allows custom envelope fields via options', async () => {
    const result = await withActionHandler(
      () => {
        throw new Error('transient timeout')
      },
      {
        code: 'UPSTREAM_TIMEOUT',
        retryable: true,
        correlationId: 'corr-123',
      }
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.code).toBe('UPSTREAM_TIMEOUT')
      expect(result.retryable).toBe(true)
      expect(result.correlationId).toBe('corr-123')
    }
  })

  it('uses custom error message when provided', async () => {
    const result = await withActionHandler(
      () => { throw new Error('internal details') },
      { errorMessage: 'custom' }
    )

    expect(result).toEqual(expect.objectContaining({ success: false, error: 'custom' }))
  })

  it('preserves original error in development', async () => {
    const originalEnv = process.env.NODE_ENV
    process.env.NODE_ENV = 'development'

    const result = await withActionHandler(
      () => { throw new Error('original') },
      { errorMessage: 'custom' }
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error).toContain('original')
    }

    process.env.NODE_ENV = originalEnv
  })

  it('handles non-Error throws', async () => {
    const result = await withActionHandler(() => {
      throw 'oops'
    })

    expect(result).toEqual(expect.objectContaining({ success: false, error: 'oops' }))
  })

  it('handles async actions', async () => {
    const result = await withActionHandler(async () => {
      await new Promise((r) => setTimeout(r, 10))
      return 42
    })

    expect(result).toEqual({ success: true, data: 42 })
  })

  it('logs error by default', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    await withActionHandler(() => { throw new Error('logged') })

    expect(spy).toHaveBeenCalled()
    spy.mockRestore()
  })

  it('skips logging when logError is false', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    await withActionHandler(
      () => { throw new Error('not logged') },
      { logError: false }
    )

    expect(spy).not.toHaveBeenCalled()
    spy.mockRestore()
  })

  it('logs structured payload with code and correlationId', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    await withActionHandler(
      () => {
        throw new Error('boom')
      },
      {
        code: 'ACTION_TEST',
        correlationId: 'corr-structured',
      }
    )

    expect(spy).toHaveBeenCalledWith(
      '[ActionError]',
      expect.objectContaining({
        code: 'ACTION_TEST',
        correlationId: 'corr-structured',
      })
    )
    spy.mockRestore()
  })

  it('type narrowing works', async () => {
    const result: ActionResult<string> = await withActionHandler(() =>
      Promise.resolve('typed')
    )

    if (result.success) {
      // TypeScript should narrow to { success: true, data: string }
      const _data: string = result.data
      expect(_data).toBe('typed')
    } else {
      // TypeScript should narrow to { success: false, error: string }
      const _error: string = result.error
      expect(_error).toBeDefined()
    }
  })
})
