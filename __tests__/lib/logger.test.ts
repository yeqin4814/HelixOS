import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

describe('Logger', () => {
  let stdoutSpy: ReturnType<typeof vi.spyOn>
  let stderrSpy: ReturnType<typeof vi.spyOn>
  const originalEnv = process.env

  beforeEach(() => {
    stdoutSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true)
    stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true)
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    stdoutSpy.mockRestore()
    stderrSpy.mockRestore()
    process.env = originalEnv
  })

  function getStdoutJSON() {
    const call = stdoutSpy.mock.calls[0]?.[0] as string
    return JSON.parse(call)
  }

  function getStderrJSON() {
    const call = stderrSpy.mock.calls[0]?.[0] as string
    return JSON.parse(call)
  }

  it('info outputs JSON with required fields', async () => {
    const { logger } = await import('@/lib/logger')
    logger.info('hello')

    const output = getStdoutJSON()
    expect(output).toHaveProperty('timestamp')
    expect(output.level).toBe('info')
    expect(output.message).toBe('hello')
  })

  it('error outputs to stderr', async () => {
    const { logger } = await import('@/lib/logger')
    logger.error('fail')

    const output = getStderrJSON()
    expect(output.level).toBe('error')
    expect(output.message).toBe('fail')
  })

  it('includes correlationId when provided', async () => {
    const { logger } = await import('@/lib/logger')
    logger.info('msg', { correlationId: 'abc' })

    const output = getStdoutJSON()
    expect(output.correlationId).toBe('abc')
  })

  it('child logger inherits parent fields', async () => {
    const { logger } = await import('@/lib/logger')
    const child = logger.child({ route: '/api/health' })
    child.info('test')

    const output = getStdoutJSON()
    expect(output.route).toBe('/api/health')
    expect(output.message).toBe('test')
  })

  it('debug is suppressed when LOG_LEVEL=info', async () => {
    process.env.LOG_LEVEL = 'info'
    // Re-import to pick up env change
    const { createLogger } = await import('@/lib/logger')
    const log = createLogger()
    log.debug('skip')

    expect(stdoutSpy).not.toHaveBeenCalled()
  })

  it('supports extra fields', async () => {
    const { logger } = await import('@/lib/logger')
    logger.info('msg', { extra: { userId: '123' } })

    const output = getStdoutJSON()
    expect(output.extra).toEqual({ userId: '123' })
  })

  it('fatal level outputs correctly', async () => {
    const { logger } = await import('@/lib/logger')
    logger.fatal('crash')

    const output = getStderrJSON()
    expect(output.level).toBe('fatal')
    expect(output.message).toBe('crash')
  })
})
