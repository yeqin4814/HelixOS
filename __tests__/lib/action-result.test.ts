import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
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

    expect(result).toEqual({ success: false, error: 'fail' })
  })

  it('uses custom error message when provided', async () => {
    const result = await withActionHandler(
      () => { throw new Error('internal details') },
      { errorMessage: 'custom' }
    )

    expect(result).toEqual({ success: false, error: 'custom' })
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

    expect(result).toEqual({ success: false, error: 'oops' })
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
