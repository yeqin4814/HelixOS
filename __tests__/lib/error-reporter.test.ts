import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/lib/logger', () => {
  const mockLogger = {
    error: vi.fn(),
    warn: vi.fn(),
    info: vi.fn(),
    fatal: vi.fn(),
  }
  return { logger: mockLogger }
})

import { logger } from '@/lib/logger'
import { LogErrorReporter } from '@/lib/error-reporter'

describe('LogErrorReporter', () => {
  let reporter: LogErrorReporter

  beforeEach(() => {
    vi.clearAllMocks()
    reporter = new LogErrorReporter()
  })

  it('captureError logs the error with context', () => {
    const error = new Error('Something broke')
    reporter.captureError({
      error,
      context: { userId: '123', action: 'save' },
    })

    expect(logger.error).toHaveBeenCalledWith(
      'Something broke',
      expect.objectContaining({
        extra: expect.objectContaining({
          context: { userId: '123', action: 'save' },
        }),
      }),
    )
  })

  it('captureError includes tags', () => {
    const error = new Error('Tagged error')
    reporter.captureError({
      error,
      tags: { service: 'api', version: '1.0' },
    })

    expect(logger.error).toHaveBeenCalledWith(
      'Tagged error',
      expect.objectContaining({
        extra: expect.objectContaining({
          tags: { service: 'api', version: '1.0' },
        }),
      }),
    )
  })

  it('captureMessage logs at correct level', () => {
    reporter.captureMessage('Watch out', 'warning')
    expect(logger.warn).toHaveBeenCalledWith('Watch out', expect.any(Object))
  })

  it('captureMessage defaults to info', () => {
    reporter.captureMessage('Just FYI')
    expect(logger.info).toHaveBeenCalledWith('Just FYI', expect.any(Object))
  })

  it('setUser stores user for subsequent reports', () => {
    reporter.setUser({ id: 'u1', email: 'a@b.com' })
    reporter.captureError({ error: new Error('fail') })

    expect(logger.error).toHaveBeenCalledWith(
      'fail',
      expect.objectContaining({
        extra: expect.objectContaining({
          user: { id: 'u1', email: 'a@b.com' },
        }),
      }),
    )
  })

  it('handles errors without context gracefully', () => {
    const error = new Error('bare error')
    expect(() => reporter.captureError({ error })).not.toThrow()
    expect(logger.error).toHaveBeenCalledWith('bare error', expect.any(Object))
  })

  it('captureError uses fatal level when specified', () => {
    reporter.captureError({ error: new Error('critical'), level: 'fatal' })
    expect(logger.fatal).toHaveBeenCalledWith('critical', expect.any(Object))
  })

  it('captureError uses warn level when specified', () => {
    reporter.captureError({ error: new Error('meh'), level: 'warning' })
    expect(logger.warn).toHaveBeenCalledWith('meh', expect.any(Object))
  })
})
